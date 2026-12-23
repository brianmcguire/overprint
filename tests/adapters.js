import { readFile } from "node:fs/promises";
import { build } from "esbuild";
import { compile as compileSvelte } from "svelte/compiler";
import { chromium } from "playwright";
import assert from "node:assert/strict";

function sveltePlugin(generate = "client") {
  return {
    name: "svelte-" + generate,
    setup(b) {
      b.onLoad({ filter: /\.svelte$/ }, async (args) => ({
        contents: compileSvelte(await readFile(args.path, "utf8"), {
          filename: args.path,
          generate,
        }).js.code,
        loader: "js",
      }));
    },
  };
}

export async function checkHost(name, setup) {
  const ext = name === "svelte" ? "svelte" : "ts";
  const bundle = await build({
    stdin: {
      contents:
        'import App from "./site/hosts/' + name + "." + ext + '";' + setup,
      resolveDir: process.cwd(),
    },
    // The consumer loads the real package stylesheet with addStyleTag below.
    loader: { ".css": "empty" },
    plugins: name === "svelte" ? [sveltePlugin("client")] : [],
    define: {
      "process.env.NODE_ENV": '"development"',
      __VUE_OPTIONS_API__: "true",
      __VUE_PROD_DEVTOOLS__: "false",
      __VUE_PROD_HYDRATION_MISMATCH_DETAILS__: "false",
    },
    bundle: true,
    platform: "browser",
    write: false,
    metafile: true,
  });
  const inputs = Object.keys(bundle.metafile.inputs);
  assert.ok(inputs.includes("dist/library/" + name + ".js"));
  for (const other of ["react", "vue", "svelte"]) {
    if (other === name) continue;
    assert.ok(
      !inputs.some((x) => x.includes("node_modules/" + other + "/")),
      name + " should not bundle " + other,
    );
  }
  const browser = await chromium.launch({ channel: "chromium" });
  try {
    const page = await browser.newPage({ reducedMotion: "reduce" });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.setDefaultTimeout(4000);
    await page.setContent("<main></main>");
    await page.addStyleTag({ path: "dist/library/overprint.css" });
    await page.addScriptTag({ content: bundle.outputFiles[0].text });
    const nodes = page.locator(".op-node");
    await nodes.first().waitFor();
    const first = await nodes.first().elementHandle();
    await nodes.nth(1).click();
    await page
      .locator(".op-span[aria-pressed=true]")
      .filter({ hasText: "Write" })
      .waitFor();
    await page.getByText("60 tokens remaining").waitFor();
    assert.equal(await page.locator(".op-score").innerText(), "100%");

    // Exercise ToolCall error recovery, cancellation, approval and log updates.
    await page.locator('.op-tool[data-state="error"]').waitFor();
    await page.getByRole("button", { name: "Retry" }).click();
    await page.locator('.op-tool[data-state="done"]').waitFor();
    await page.getByText("55 tokens remaining").waitFor();

    await page.getByRole("button", { name: "Hold run" }).click();
    await page.getByRole("button", { name: "Send" }).click();
    await page.getByRole("button", { name: "Stop" }).click();
    assert.match(
      await page.getByRole("log").innerText(),
      /Stopped press check/,
    );

    await page.getByRole("button", { name: "Lock press" }).click();
    await page.getByRole("button", { name: "Send" }).click();
    await page.getByRole("button", { name: "Approve once" }).click();
    assert.match(await page.getByRole("log").innerText(), /Locked edition 04/);
    assert.ok(await first.evaluate((el) => el.isConnected));

    await page.getByRole("button", { name: "Restart" }).click();
    await page
      .locator(".op-node[aria-pressed=true]")
      .filter({ hasText: "Read" })
      .waitFor();
    await page.getByText("80 tokens remaining").waitFor();
    assert.equal(await page.locator(".op-approval").count(), 0);

    await page.evaluate(() => window.cleanup());
    assert.equal(await nodes.count(), 0);
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
}
