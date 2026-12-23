import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { build } from "esbuild";
import { compile as compileSvelte } from "svelte/compiler";
import { chromium } from "playwright";

// One synthetic view per host. The server and the browser bundle the same module.
const apps = {
  react: {
    module: `
import { createElement as h, useState } from "react";
import {
  ApprovalPrompt,
  Button,
  ChatComposer,
  ChatTranscript,
  NetworkGraph,
  Surface,
  ToolCall,
} from "@vincentkoc/overprint/react";
const nodes = [{ id: "a", label: "Read" }, { id: "b", label: "Write" }];
const edges = [{ from: "a", to: "b" }];
export default function App() {
  const [value, onChange] = useState("b");
  const [decision, setDecision] = useState();
  const [messages, setMessages] = useState([
    { role: "agent", author: "Quarto", text: "Ready to lock Press B." },
  ]);
  return h(Surface, { theme: "overprint-night" },
    h(Button, { onClick: () => onChange("a") }, "Restart"),
    h(NetworkGraph, { label: "Flow", nodes, edges, value, onChange }),
    h(ChatTranscript, { label: "Log", messages }),
    h(ToolCall, { name: "Read folio", state: "done", input: "{}", output: "ok" }),
    h(ApprovalPrompt, {
      label: "Lock Press B?",
      detail: "180 sheets",
      decision,
      onDecide: setDecision,
    }),
    h(ChatComposer, {
      label: "Command",
      onSend: (text) =>
        setMessages((list) => [...list, { role: "user", author: "You", text }]),
    }));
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
import {
  ApprovalPrompt,
  Button,
  ChatComposer,
  ChatTranscript,
  NetworkGraph,
  Surface,
  ToolCall,
} from "@vincentkoc/overprint/vue";
const nodes = [{ id: "a", label: "Read" }, { id: "b", label: "Write" }];
const edges = [{ from: "a", to: "b" }];
export default defineComponent({
  setup() {
    const value = ref("b");
    const decision = ref();
    const messages = ref([
      { role: "agent", author: "Quarto", text: "Ready to lock Press B." },
    ]);
    const onChange = (next) => (value.value = next);
    return () => h(Surface, { theme: "overprint-night" }, () => [
      h(Button, { onClick: () => onChange("a") }, () => "Restart"),
      h(NetworkGraph, { label: "Flow", nodes, edges, value: value.value, onChange }),
      h(ChatTranscript, { label: "Log", messages: messages.value }),
      h(ToolCall, { name: "Read folio", state: "done", input: "{}", output: "ok" }),
      h(ApprovalPrompt, {
        label: "Lock Press B?",
        detail: "180 sheets",
        decision: decision.value,
        onDecide: (choice) => (decision.value = choice),
      }),
      h(ChatComposer, {
        label: "Command",
        onSend: (text) =>
          (messages.value = [...messages.value, { role: "user", author: "You", text }]),
      }),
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
  svelte: {
    module: (generate) =>
      compileSvelte(
        '<script>\n  import { ApprovalPrompt, Button, ChatComposer, ChatTranscript, NetworkGraph, Surface, ToolCall } from "@vincentkoc/overprint/svelte";\n  const nodes = [{ id: "a", label: "Read" }, { id: "b", label: "Write" }];\n  const edges = [{ from: "a", to: "b" }];\n  let value = $state("b");\n  let decision = $state();\n  let messages = $state([{ role: "agent", author: "Quarto", text: "Ready to lock Press B." }]);\n  const onChange = (next) => (value = next);\n</script>\n<Surface theme="overprint-night">\n  <Button onclick={() => onChange("a")}>Restart</Button>\n  <NetworkGraph label="Flow" {nodes} {edges} {value} {onChange} />\n  <ChatTranscript label="Log" {messages} />\n  <ToolCall name="Read folio" state="done" input="&#123;&#125;" output="ok" />\n  <ApprovalPrompt label="Lock Press B?" detail="180 sheets" {decision} onDecide={(c) => (decision = c)} />\n  <ChatComposer label="Command" onSend={(text) => (messages = [...messages, { role: "user", author: "You", text }])} />\n</Surface>',
        { filename: "App.svelte", generate },
      ).js.code,
    server:
      '\nimport { render } from "svelte/server";\nexport const html = () => render(App).body;',
    client:
      '\nimport { hydrate } from "svelte";\nhydrate(App, { target: document.querySelector("main") });',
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
  test(`the ${name} entry renders on a server and hydrates the data and agent views in a browser`, async (t) => {
    const prefix = "import App from './app.js';";
    const serverFiles = {
      "app.js":
        typeof app.module === "function" ? app.module("server") : app.module,
    };
    const clientFiles = {
      "app.js":
        typeof app.module === "function" ? app.module("client") : app.module,
    };
    // Bundle for Node with packages left external, as a server framework would.
    const root = await mkdtemp(resolve("dist/server-"));
    t.after(() => rm(root, { recursive: true, force: true }));
    const server = await build({
      stdin: {
        contents: prefix + app.server,
        resolveDir: root,
      },
      plugins: [virtual(serverFiles)],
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
    // Data and conversation views reserve empty hosts on the server and mount in the browser.
    assert.doesNotMatch(markup, /op-node|op-chat-log/);

    const client = await bundle(prefix + app.client, {
      plugins: [virtual(clientFiles)],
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
    await page.getByRole("button", { name: "Approve once" }).click();
    await page.getByText("approved", { exact: true }).waitFor();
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
