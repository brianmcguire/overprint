import { test } from "node:test";
import { mkdtemp, writeFile, readFile, rm } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import assert from "node:assert/strict";
import { build } from "esbuild";
import { compileSolid } from "@vincentkoc/overprint/compiler";
test("package exports and CLI work for a separate consumer", async () => {
  const root = await mkdtemp("dist/consumer-");
  try {
    const entry =
      'import {Button} from "@vincentkoc/overprint/solid"; export const App=()=> <Button>Print</Button>';
    await writeFile(root + "/app.tsx", entry);
    const run = (...args) =>
      execFileSync(process.execPath, ["src/compiler/cli.js", ...args], {
        stdio: "pipe",
      });
    run("solid", root + "/app.tsx", root + "/app.js");
    assert.equal(
      await readFile(root + "/app.js", "utf8"),
      compileSolid(entry, root + "/app.tsx"),
    );
    assert.throws(
      () => run("solid", root + "/app.tsx", root + "/app.js"),
      /Output exists/,
    );
    run("tokens", "src/tokens.json", root + "/theme.css");
    assert.match(await readFile(root + "/theme.css", "utf8"), /overprint-mono/);
    const output = await build({
      entryPoints: [root + "/app.js"],
      bundle: true,
      platform: "browser",
      write: false,
    });
    assert.ok(output.outputFiles[0].text.includes("Print"));
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("importing a button leaves unrelated component templates out of each host", async () => {
  for (const host of ["solid", "react", "vue", "svelte"]) {
    const { outputFiles } = await build({
      stdin: {
        contents: 'export { Button } from "@vincentkoc/overprint/' + host + '"',
        resolveDir: process.cwd(),
      },
      platform: "browser",
      format: "esm",
      bundle: true,
      minify: true,
      write: false,
      external: ["solid-js", "react", "vue", "svelte"],
    });
    const js = outputFiles[0].text;
    assert.match(js, /op-button/);
    assert.doesNotMatch(
      js,
      /op-network|op-trace|op-chart|op-dialog|op-toast|op-table/,
      host,
    );
  }
});
