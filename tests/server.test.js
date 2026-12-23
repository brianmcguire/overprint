import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { build } from "esbuild";
import { chromium } from "playwright";

// One synthetic view per host. The server and the browser bundle the same module.
const apps = {
  react: {
    module: `
import { createElement as h, useState } from "react";
import { Surface, Button, NetworkGraph } from "@vincentkoc/overprint/react";
const nodes = [{ id: "a", label: "Read" }, { id: "b", label: "Write" }];
const edges = [{ from: "a", to: "b" }];
export default function App() {
  const [value, onChange] = useState("b");
  return h(Surface, { theme: "overprint-night" },
    h(Button, { onClick: () => onChange("a") }, "Restart"),
    h(NetworkGraph, { label: "Flow", nodes, edges, value, onChange }));
}`,
    server: `
import { createElement } from "react";
import { renderToString } from "react-dom/server";
export const html = () => renderToString(createElement(App));`,
    client: `
import { createElement } from "react";
import { hydrateRoot } from "react-dom/client";
hydrateRoot(document.querySelector("main"), createElement(App));`,
  },
  vue: {
    module: `
import { defineComponent, h, ref } from "vue";
import { Surface, Button, NetworkGraph } from "@vincentkoc/overprint/vue";
const nodes = [{ id: "a", label: "Read" }, { id: "b", label: "Write" }];
const edges = [{ from: "a", to: "b" }];
export default defineComponent({
  setup() {
    const value = ref("b");
    const onChange = (next) => (value.value = next);
    return () => h(Surface, { theme: "overprint-night" }, () => [
      h(Button, { onClick: () => onChange("a") }, () => "Restart"),
      h(NetworkGraph, { label: "Flow", nodes, edges, value: value.value, onChange }),
    ]);
  },
});`,
    server: `
import { createSSRApp } from "vue";
import { renderToString } from "vue/server-renderer";
export const html = () => renderToString(createSSRApp(App));`,
    client: `
import { createSSRApp } from "vue";
createSSRApp(App).mount("main");`,
  },
};

const bundle = (contents, options) =>
  build({
    stdin: { contents, resolveDir: process.cwd() },
    bundle: true,
    format: "esm",
    write: false,
    ...options,
  });

for (const [name, app] of Object.entries(apps)) {
  test(`the ${name} entry renders on a server and hydrates the data views in a browser`, async (t) => {
    const prefix = "import App from './app.js';";
    const files = {
      "app.js": app.module,
    };
    // Bundle for Node with packages left external, as a server framework would.
    const root = await mkdtemp(resolve("dist/server-"));
    t.after(() => rm(root, { recursive: true, force: true }));
    const server = await build({
      stdin: {
        contents: prefix + app.server,
        resolveDir: root,
      },
      plugins: [virtual(files)],
      bundle: true,
      format: "esm",
      platform: "node",
      packages: "external",
      outfile: join(root, "server.mjs"),
      // The output lives inside the package so self-references resolve.
      absWorkingDir: process.cwd(),
    });
    assert.deepEqual(server.errors, []);
    const { html } = await import(pathToFileURL(join(root, "server.mjs")).href);
    const markup = await html();
    assert.match(markup, /class="op"/);
    assert.match(markup, /data-theme="overprint-night"/);
    assert.match(markup, />Restart</);
    // Data views reserve an empty host on the server and render in the browser.
    assert.doesNotMatch(markup, /op-node/);

    const client = await bundle(prefix + app.client, {
      plugins: [virtual(files)],
      platform: "browser",
      define: {
        "process.env.NODE_ENV": '"development"',
        __VUE_OPTIONS_API__: "true",
        __VUE_PROD_DEVTOOLS__: "false",
        __VUE_PROD_HYDRATION_MISMATCH_DETAILS__: "true",
      },
    });
    const browser = await chromium.launch({ channel: "chromium" });
    t.after(() => browser.close());
    const page = await browser.newPage({ reducedMotion: "reduce" });
    page.setDefaultTimeout(4000);
    const problems = [];
    page.on("pageerror", (e) => problems.push(e.message));
    page.on("console", (m) => {
      if (["error", "warning"].includes(m.type())) problems.push(m.text());
    });
    await page.setContent("<main>" + markup + "</main>");
    await page.addStyleTag({ path: "dist/library/overprint.css" });
    const restart = page.getByRole("button", { name: "Restart" });
    const before = await restart.elementHandle();
    await page.addScriptTag({ content: client.outputFiles[0].text });
    await page
      .locator(".op-node[aria-pressed=true]")
      .filter({ hasText: "Write" })
      .waitFor();
    await restart.click();
    await page
      .locator(".op-node[aria-pressed=true]")
      .filter({ hasText: "Read" })
      .waitFor();
    // Hydration adopts the server button instead of replacing it.
    assert.ok(await before.evaluate((el) => el.isConnected));
    assert.deepEqual(problems, []);
  });
}

function virtual(files) {
  return {
    name: "virtual",
    setup(b) {
      b.onResolve({ filter: /^\.\/app\.js$/ }, (args) => ({
        path: args.path,
        namespace: "virtual",
      }));
      b.onLoad({ filter: /.*/, namespace: "virtual" }, (args) => ({
        contents: files[args.path.slice(2)],
        resolveDir: process.cwd(),
        loader: "js",
      }));
    },
  };
}
