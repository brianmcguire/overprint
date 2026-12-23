import { solidFiles } from "./solid.js";
import { createHash, hash as digest } from "node:crypto";
import { brotliCompressSync } from "node:zlib";
import { copyFile, readFile, writeFile } from "node:fs/promises";
import { build } from "esbuild";
import { compileSolid } from "../src/compiler/index.js";
import rows from "../src/catalog.json" with { type: "json" };
import { resolve } from "node:path";
import { sources, display } from "./examples.js";
const snippets = {
  ...Object.fromEntries(rows.map(({ name }, i) => [name, display[i]])),
  React: await readFile("site/hosts/react.ts", "utf8"),
  Vue: await readFile("site/hosts/vue.ts", "utf8"),
  Svelte: await readFile("site/hosts/svelte.svelte", "utf8"),
};
await writeFile(
  "dist/sources.js",
  "export default " + JSON.stringify(snippets) + ";\n",
);
const catalog = rows.map(({ name, group }) => ({ name, group }));
const examples = [
  "export const usage=" + JSON.stringify(rows.map((c) => c.usage)) + ";",
  'import {createSignal} from "solid-js";',
  "import {" + rows.map((c) => c.name).join(",") + '} from "../src/solid";',
  ...sources.map((s) => s.body),
  "export const examples=[" +
    rows.map((c) => c.name + "Example").join(",") +
    "];",
].join("\n");
const plugin = {
  name: "solid",
  setup(b) {
    // Search needs only names and groups until a reader opens Components.
    b.onResolve({ filter: /^virtual:catalog$/ }, () => ({
      path: "catalog.js",
      namespace: "generated",
    }));
    b.onLoad({ filter: /^catalog\.js$/, namespace: "generated" }, () => ({
      contents: "export const catalog=" + JSON.stringify(catalog) + ";",
    }));
    b.onResolve({ filter: /^virtual:examples$/ }, () => ({
      path: "examples.tsx",
      namespace: "generated",
    }));
    b.onLoad({ filter: /\.tsx$/, namespace: "generated" }, (args) => ({
      contents: compileSolid(examples, args.path),
      loader: "js",
      resolveDir: resolve("site"),
    }));
  },
};
await build({
  entryPoints: ["site/app.tsx", "site/catalogue.tsx"],
  splitting: true,
  chunkNames: "shared",
  bundle: true,
  platform: "browser",
  format: "esm",
  plugins: [plugin, solidFiles],
  external: ["./sources.js"],
  outdir: "dist",
  minify: true,
});
const pages = ["index.html", "native.html"];
const styles = ["site.css", "desk.css", "press.css", "lab.css"];
await build({
  stdin: {
    contents: styles.map((name) => `@import "./${name}";`).join("\n"),
    loader: "css",
    resolveDir: resolve("site"),
  },
  bundle: true,
  outfile: "dist/site.css",
  minify: true,
});
for (const path of pages) await copyFile("site/" + path, "dist/" + path);
const assets = [
  ...pages,
  "site.css",
  "app.js",
  "shared.js",
  "catalogue.js",
  "sources.js",
  "library/overprint.css",
  "library/geist.woff2",
  "library/geist-mono.woff2",
];
const worker = await readFile("site/offline-worker.js", "utf8");
const hash = createHash("sha256").update(worker);
// Spend compression time once per build. The preview can safely serve newer
// source files during a rebuild because only exact bytes match this cache.
const compressed = {};
for (const path of assets) {
  const bytes = await readFile("dist/" + path);
  hash.update(path).update(bytes);
  if (!path.endsWith(".woff2"))
    compressed[digest("sha256", bytes)] =
      brotliCompressSync(bytes).toString("base64");
}
await writeFile("dist/.preview-br.json", JSON.stringify(compressed));
const revision = hash.digest("hex").slice(0, 20);
await writeFile(
  "dist/offline-worker.js",
  "const ASSETS=" +
    JSON.stringify(assets) +
    ", REVISION=" +
    JSON.stringify(revision) +
    ";\n" +
    worker,
);
