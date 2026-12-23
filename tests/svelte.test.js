import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { build } from "esbuild";
import { compile as compileSvelte } from "svelte/compiler";
import { chromium } from "playwright";
import { checkHost } from "./adapters.js";

test("the Svelte guide updates and unmounts shared data views", () =>
  checkHost(
    "svelte",
    [
      'import { mount, unmount } from "svelte";',
      'const app = mount(App, { target: document.querySelector("main") });',
      'window.cleanup = () => unmount(app);',
    ].join("\n"),
  ));

test("the Svelte source export works with the svelte condition and handles delayed loads", async (t) => {
  const sveltePlugin = {
    name: "svelte-client",
    setup(b) {
      b.onLoad({ filter: /\.svelte$/ }, async (args) => ({
        contents: compileSvelte(await readFile(args.path, "utf8"), {
            filename: args.path,
            generate: "client",
          }).js.code,
          loader: "js",
      }));
    },
  };

  // Test the raw "svelte" export condition (as Vite / SvelteKit resolves it).
  const sourceBundle = await build({
    stdin: {
      contents: [
        'import { mount, unmount } from "svelte";',
        'import App from "./site/hosts/svelte.svelte";',
        'const app = mount(App, { target: document.querySelector("main") });',
        'window.cleanup = () => unmount(app);',
      ].join("\n"),
      resolveDir: process.cwd(),
    },
    loader: { ".css": "empty" },
    conditions: ["svelte"],
    plugins: [sveltePlugin],
    bundle: true,
    platform: "browser",
    write: false,
    metafile: true,
  });
  assert.ok(
    Object.keys(sourceBundle.metafile.inputs).includes(
      "dist/library/svelte-source.js",
    ),
  );

  // Test prop changes while lazy view is loading and unmount before resolution.
  const delayedSfc = [
    "<script>",
    '  import View from "./dist/library/svelte-view.svelte";',
    "  let { load, value } = $props();",
    "</script>",
    '<View {load} label="Flow" nodes={[{ id: "a", label: "Read" }, { id: "b", label: "Write" }]} edges={[{ from: "a", to: "b" }]} {value} />',
  ].join("\n");
  const wrapperSfc = [
    "<script>",
    '  import Delayed from "virtual:delayed";',
    "  let { load, expose } = $props();",
    '  let value = $state("a");',
    "  expose((next) => { value = next; });",
    "</script>",
    "<Delayed {load} {value} />",
  ].join("\n");

  const delayedBundle = await build({
    stdin: {
      contents: [
        'import { mount, unmount, flushSync } from "svelte";',
        'import { NetworkGraph } from "./dist/library/solid.js";',
        'import Wrapper from "virtual:wrapper";',
        "window.runDelayedTest = async () => {",
        '  const target = document.querySelector("#delayed");',
        "  let resolveFirst;",
        "  const firstLoad = () => new Promise((r) => { resolveFirst = () => r(NetworkGraph); });",
        "  let setVal;",
        "  const app = mount(Wrapper, { target, props: { load: firstLoad, expose: (fn) => (setVal = fn) } });",
        '  setVal("b");',
        "  flushSync();",
        "  resolveFirst();",
        "  await new Promise((r) => setTimeout(r, 30));",
        '  const selected = target.querySelector(".op-node[aria-pressed=true]")?.textContent?.trim();',
        "  unmount(app);",
        "  let resolveSecond;",
        "  const secondLoad = () => new Promise((r) => { resolveSecond = () => r(NetworkGraph); });",
        '  const target2 = document.querySelector("#unmounted");',
        "  const app2 = mount(Wrapper, { target: target2, props: { load: secondLoad, expose: () => {} } });",
        "  flushSync();",
        "  unmount(app2);",
        "  resolveSecond();",
        "  await new Promise((r) => setTimeout(r, 30));",
        '  return { selected, leakedCount: target2.querySelectorAll(".op-node").length };',
        "};",
      ].join("\n"),
      resolveDir: process.cwd(),
    },
    plugins: [
      sveltePlugin,
      {
        name: "virtual-delayed",
        setup(b) {
          b.onResolve({ filter: /^virtual:(delayed|wrapper)$/ }, (args) => ({
            path: args.path,
            namespace: "virtual",
          }));
          b.onLoad({ filter: /^virtual:delayed$/, namespace: "virtual" }, () => ({
            contents: compileSvelte(delayedSfc, { filename: "Delayed.svelte", generate: "client" }).js.code,
            resolveDir: process.cwd(),
            loader: "js",
          }));
          b.onLoad({ filter: /^virtual:wrapper$/, namespace: "virtual" }, () => ({
            contents: compileSvelte(wrapperSfc, { filename: "Wrapper.svelte", generate: "client" }).js.code,
            resolveDir: process.cwd(),
            loader: "js",
          }));
        },
      },
    ],
    bundle: true,
    platform: "browser",
    write: false,
  });

  const browser = await chromium.launch({ channel: "chromium" });
  t.after(() => browser.close());
  const page = await browser.newPage({ reducedMotion: "reduce" });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.setDefaultTimeout(4000);

  await page.setContent("<main></main>");
  await page.addStyleTag({ path: "dist/library/overprint.css" });
  await page.addScriptTag({ content: sourceBundle.outputFiles[0].text });
  await page.locator(".op-node").nth(1).click();
  await page
    .locator(".op-span[aria-pressed=true]")
    .filter({ hasText: "Write" })
    .waitFor();
  await page.evaluate(() => window.cleanup());
  assert.equal(await page.locator(".op-node").count(), 0);

  await page.setContent('<div id="delayed"></div><div id="unmounted"></div>');
  await page.addScriptTag({ content: delayedBundle.outputFiles[0].text });
  const result = await page.evaluate(() => window.runDelayedTest());
  assert.match(result.selected, /Write/);
  assert.equal(result.leakedCount, 0);
  assert.deepEqual(errors, []);
});
