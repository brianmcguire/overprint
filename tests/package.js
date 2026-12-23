import { execFileSync } from "node:child_process";
import { mkdtemp, readFile, writeFile, rm, realpath } from "node:fs/promises";
import { join, resolve } from "node:path";
import { build } from "esbuild";
import { chromium } from "playwright";
import assert from "node:assert/strict";
import { display } from "../tools/examples.js";
import manifest from "../package.json" with { type: "json" };

assert.equal(manifest.private, true);
const root = await mkdtemp(resolve("dist/pack-"));
try {
  const run = (program, args) =>
    execFileSync(program, args, {
      cwd: root,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "inherit"],
    });
  const [archive] = JSON.parse(
    execFileSync(
      "npm",
      ["pack", "--ignore-scripts", "--json", "--pack-destination", root],
      { encoding: "utf8" },
    ),
  );
  for (const { path } of archive.files) {
    assert.match(
      path,
      /^(README.md|package.json|NOTICE.md|skills\/overprint\/SKILL.md|docs\/guide.md|src\/tokens.json|src\/compiler\/[\w.-]+|dist\/library\/[\w.-]+)$/,
    );
  }
  for (const path of ["./react", "./vue", "./svelte"]) {
    for (const target of Object.values(manifest.exports[path]))
      assert.ok(
        archive.files.some((file) => file.path === target.slice(2)),
        target,
      );
  }
  const version = JSON.parse(
    await readFile("node_modules/solid-js/package.json", "utf8"),
  ).version;
  await writeFile(
    join(root, "package.json"),
    JSON.stringify({
      name: "paper-proof",
      version: "0.0.0",
      private: true,
      type: "module",
    }),
  );
  run("npm", [
    "install",
    "--no-audit",
    "--no-fund",
    "--ignore-scripts",
    "--prefer-offline",
    "./" + archive.filename,
    "solid-js@" + version,
    ...["react", "react-dom", "@types/react", "vue", "svelte"].map(
      (name) => name + "@" + manifest.devDependencies[name],
    ),
  ]);
  const base = join(root, "node_modules", manifest.name);
  assert.ok((await realpath(base)).startsWith(root + "/"));
  const source = [
    'import {render} from "solid-js/web";',
    'import {createSignal} from "solid-js";',
    'import {Button, Surface, NetworkGraph, TraceWaterfall, FrostPanel} from "@vincentkoc/overprint/solid";',
    "const [n,set] = createSignal<number>(0);",
    'const [step,select] = createSignal("read");',
    'const spans=[{id:"read",label:"Read",start:0,duration:12},{id:"write",label:"Write",start:12,duration:87}];',
    'render(()=><Surface theme="overprint-night">',
    "<FrostPanel><Button onClick={()=>set(n()+1)}>Copies {n()}</Button></FrostPanel>",
    '<NetworkGraph label="Caption" nodes={spans} edges={[{from:"read",to:"write"}]} value={step()} onChange={select}/>',
    '<TraceWaterfall label="Timing" spans={spans} value={step()} onChange={select}/>',
    "</Surface>,document.body);",
  ].join("\n");
  await writeFile(join(root, "app.tsx"), source);
  // Typecheck exactly what Copy JSX gives the consumer against the installed declarations.
  const modules = await Promise.all(
    display.map(async (code, i) => {
      const path = "example-" + i + ".tsx";
      await writeFile(join(root, path), code);
      return path;
    }),
  );
  for (const host of ["react", "vue"]) {
    const file = host + ".ts";
    await writeFile(join(root, file), await readFile("site/hosts/" + file));
    modules.push(file);
  }
  await writeFile(
    join(root, "svelte.ts"),
    [
      'import type { ComponentProps } from "svelte";',
      "import {",
      "  Surface,",
      "  Button,",
      "  NetworkGraph,",
      "  TraceWaterfall,",
      "  ContextMeter,",
      "  EvalMatrix,",
      "  ChatTranscript,",
      "  ChatComposer,",
      "  ToolCall,",
      "  ApprovalPrompt,",
      '} from "@vincentkoc/overprint/svelte";',
      'export const surface: ComponentProps<typeof Surface> = { theme: "overprint-mono" };',
      'export const button: ComponentProps<typeof Button> = { tone: "primary", pending: false, onclick: () => {} };',
      "export const graph: ComponentProps<typeof NetworkGraph> = {",
      '  label: "Flow",',
      '  nodes: [{ id: "a", label: "Read" }],',
      "  edges: [],",
      '  value: "a",',
      "  onChange: () => {},",
      "};",
      "export const trace: ComponentProps<typeof TraceWaterfall> = {",
      '  label: "Time",',
      '  spans: [{ id: "a", label: "Read", start: 0, duration: 12 }],',
      '  value: "a",',
      "  onChange: () => {},",
      "};",
      "export const meter: ComponentProps<typeof ContextMeter> = {",
      '  label: "Budget",',
      "  limit: 100,",
      '  sections: [{ label: "Output", tokens: 20 }],',
      "};",
      "export const matrix: ComponentProps<typeof EvalMatrix> = {",
      '  label: "Scores",',
      '  columns: ["Pass"],',
      '  rows: [{ id: "a", label: "Case", scores: [1] }],',
      "};",
      "export const chat: ComponentProps<typeof ChatTranscript> = {",
      '  label: "Log",',
      '  messages: [{ role: "agent", author: "Quarto", text: "Ready" }],',
      "};",
      "export const composer: ComponentProps<typeof ChatComposer> = {",
      '  label: "Command",',
      "  onSend: () => {},",
      "};",
      "export const tool: ComponentProps<typeof ToolCall> = {",
      '  name: "Read folio",',
      '  state: "done",',
      '  input: "{}",',
      "};",
      "export const approval: ComponentProps<typeof ApprovalPrompt> = {",
      '  label: "Lock Press B?",',
      '  detail: "180 sheets",',
      "  onDecide: () => {},",
      "};",
    ].join("\n"),
  );
  modules.push("svelte.ts");
  await writeFile(
    join(root, "tsconfig.json"),
    JSON.stringify({
      compilerOptions: {
        strict: true,
        jsx: "preserve",
        jsxImportSource: "solid-js",
        target: "ES2022",
        moduleResolution: "bundler",
        module: "ESNext",
        types: [],
        noEmit: true,
      },
      files: ["app.tsx", ...modules],
    }),
  );
  run(process.execPath, [
    resolve("node_modules/typescript/bin/tsc"),
    "-p",
    ".",
  ]);
  run("node_modules/.bin/overprint", ["solid", "app.tsx", "app.js"]);
  const result = await build({
    entryPoints: [join(root, "app.js")],
    bundle: true,
    platform: "browser",
    write: false,
    metafile: true,
  });
  const imports = Object.keys(result.metafile.inputs).map((p) => resolve(p));
  assert.ok(imports.includes(join(base, "dist/library/solid.js")));
  assert.ok(
    imports
      .filter((x) => x.includes("node_modules"))
      .every((x) => x.startsWith(root + "/")),
  );
  const browser = await chromium.launch({ channel: "chromium" });
  try {
    const page = await browser.newPage();
    await page.setContent(
      '<!doctype html><html lang="en"><title>Proof</title><body></body></html>',
    );
    await page.addStyleTag({ path: join(base, "dist/library/overprint.css") });
    await page.addScriptTag({ content: result.outputFiles[0].text });
    await page
      .getByRole("button", { name: "Copies 0" })
      .click({ timeout: 4000 });
    assert.equal(
      await page.locator(".op-frost button").textContent(),
      "Copies 1",
    );
    const nodes = page.locator(".op-node"),
      rows = page.locator(".op-span");
    await nodes.nth(1).click({ timeout: 4000 });
    assert.equal(await rows.nth(1).getAttribute("aria-pressed"), "true");
    await rows.first().click({ timeout: 4000 });
    assert.equal(await nodes.first().getAttribute("aria-pressed"), "true");
    assert.equal(
      await nodes.first().evaluate((n) => getComputedStyle(n).position),
      "absolute",
    );
    assert.equal(
      await page
        .locator(".op")
        .evaluate((el) => getComputedStyle(el).backgroundColor),
      "rgb(16, 13, 22)",
    );
  } finally {
    await browser.close();
  }
  console.log(
    "Installed private tarball, checked",
    display.length,
    "Solid examples plus all three typed host guides and rendered linked Solid controls in Chromium",
    archive.files.length,
    "files",
  );
} finally {
  await rm(root, { recursive: true, force: true });
}
