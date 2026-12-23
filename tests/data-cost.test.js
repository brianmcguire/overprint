import test from "node:test";
import assert from "node:assert/strict";
import { build } from "esbuild";
import { chromium } from "playwright";

async function dataPage(t) {
  const browser = await chromium.launch({ channel: "chromium" });
  t.after(() => browser.close());
  const page = await browser.newPage();
  const { outputFiles } = await build({
    stdin: {
      contents: `
      import { render } from 'solid-js/web';
      import { createComponent, createSignal } from 'solid-js';
      import { Heatmap, TraceWaterfall, NetworkGraph, ChatTranscript } from '@vincentkoc/overprint/solid';
      import { mount } from './dist/library/interop.js';
      window.ui = {mount, render, createComponent, createSignal, Heatmap, TraceWaterfall, NetworkGraph, ChatTranscript};
    `,
      resolveDir: process.cwd(),
    },
    bundle: true,
    write: false,
    platform: "browser",
  });
  await page.addScriptTag({ content: outputFiles[0].text });
  return page;
}

test("heatmap scaling and waterfall selection read data linearly", async (t) => {
  const page = await dataPage(t);
  const n = 160;
  // Count property reads instead of depending on wall time or machine load.
  const result = await page.evaluate((n) => {
    const { render, createComponent, createSignal, Heatmap, TraceWaterfall } =
      window.ui;
    let values = 0,
      ids = 0;
    const samples = Array.from({ length: n }, (_, i) => ({
      label: "step " + i,
      start: i,
      duration: 1,
      get value() {
        values++;
        return i;
      },
      get id() {
        ids++;
        return String(i);
      },
    }));
    const [points, set] = createSignal(samples);
    const [active, select] = createSignal(String(n - 1));
    const dispose = render(
      () => [
        createComponent(Heatmap, {
          label: "Count",
          unit: "steps",
          get points() {
            return points();
          },
        }),
        createComponent(TraceWaterfall, {
          label: "Time",
          get spans() {
            return points();
          },
          get value() {
            return active();
          },
        }),
      ],
      document.body,
    );
    const setup = { values, ids };
    ids = 0;
    select(String(n - 2));
    const changed = ids;
    const selected = () =>
      document.querySelector("[aria-pressed=true] span").textContent;
    const label = selected();
    set(samples.slice(0, 4));
    const fallback = selected();
    const peak = document.querySelector(".op-heat span:last-child").style
      .borderColor;
    dispose();
    return { setup, changed, label, fallback, peak };
  }, n);
  assert.equal(result.label, "step 158");
  assert.equal(result.fallback, "step 0");
  assert.match(result.peak, /100%/);
  assert.ok(result.setup.values <= 5 * n, JSON.stringify(result));
  assert.ok(
    result.setup.ids <= 5 * n && result.changed <= 5 * n,
    JSON.stringify(result),
  );
});

test("resizing a graph scales it without revisiting edges until orientation changes", async (t) => {
  const page = await dataPage(t);
  await page.evaluate(() => {
    const { render, createComponent, NetworkGraph } = window.ui;
    const nodes = ["A", "B", "C", "D"].map((id) => ({ id, label: id }));
    window.reads = 0;
    const edges = nodes.slice(1).map(({ id }, i) => ({
      get from() {
        window.reads++;
        return nodes[i].id;
      },
      to: id,
    }));
    render(
      () => createComponent(NetworkGraph, { nodes, edges, label: "Flow" }),
      document.body,
    );
  });
  const resize = async (width) =>
    page.locator(".op-net-viewport").evaluate((view, width) => {
      view.style.width = width + "px";
    }, width);
  const fit = async (width) =>
    page.waitForFunction(
      (width) =>
        document.querySelector(".op-net-size").getBoundingClientRect().width ===
        width,
      width,
    );
  await resize(640);
  await fit(640);
  const reads = await page.evaluate(() => window.reads);
  await resize(590);
  await fit(590);
  assert.equal(await page.evaluate(() => window.reads), reads);
  await resize(420);
  await page.waitForFunction(() => {
    const [a, b] = document.querySelectorAll(".op-node");
    return a.style.left === b.style.left && a.style.top !== b.style.top;
  });
  assert.ok((await page.evaluate(() => window.reads)) > reads);
});
test("chat follows new messages without pulling a reader away from older replies", async (t) => {
  const page = await dataPage(t);
  await page.addStyleTag({ path: "dist/library/overprint.css" });
  await page.evaluate(() => {
    const { render, createComponent, createSignal, ChatTranscript } = window.ui;
    const message = (role) => ({
      role,
      author: "Studio",
      text: "Review this job.",
    });
    const [messages, set] = createSignal(
      Array.from({ length: 20 }, () => message("agent")),
    );
    window.appendMessage = (role) => set((rows) => [...rows, message(role)]);
    render(
      () =>
        createComponent(ChatTranscript, {
          label: "Log",
          get messages() {
            return messages();
          },
        }),
      document.body,
    );
  });
  const log = page.getByRole("log");
  const atEnd = () =>
    page.waitForFunction(() => {
      const el = document.querySelector("[role=log]");
      return (
        el.scrollTop > 0 && el.scrollHeight - el.clientHeight - el.scrollTop < 2
      );
    });
  await atEnd();
  await log.evaluate(
    (el) =>
      new Promise((resolve) => {
        el.addEventListener("scroll", () => resolve(), { once: true });
        el.scrollTop = 0;
      }),
  );
  await page.evaluate(async () => {
    window.appendMessage("agent");
    await new Promise(requestAnimationFrame);
    await new Promise(requestAnimationFrame);
  });
  assert.equal(await log.evaluate((el) => el.scrollTop), 0);
  await page.evaluate(() => window.appendMessage("user"));
  await atEnd();
});

test("interop updates only changed host props without revisiting graph or trace inputs", async (t) => {
  const page = await dataPage(t);
  const result = await page.evaluate(() => {
    const { mount, NetworkGraph, TraceWaterfall } = window.ui;
    let nodeReads = 0,
      spanReads = 0;
    const nodes = ["a", "b", "c"].map((id, i) => ({
      get id() {
        if (i === 2) nodeReads++;
        return id;
      },
      label: id,
    }));
    const edges = [
      { from: "a", to: "b" },
      { from: "b", to: "c" },
    ];
    const spans = ["a", "b", "c"].map((id, i) => ({
      get id() {
        spanReads++;
        return id;
      },
      label: id,
      start: i * 10,
      duration: 10,
    }));
    const netHost = document.body.appendChild(document.createElement("div"));
    const traceHost = document.body.appendChild(document.createElement("div"));
    const net = mount(netHost, NetworkGraph, {
      label: "Flow",
      nodes,
      edges,
      value: "a",
    });
    const trace = mount(traceHost, TraceWaterfall, {
      label: "Time",
      spans,
      value: "b",
      elapsed: 10,
    });
    nodeReads = 0;
    spanReads = 0;
    // Changing selection or re-rendering with identical props keeps graph memos cached.
    net.update({ label: "Flow", nodes, edges, value: "b" });
    net.update({ label: "Flow", nodes, edges, value: "b" });
    // Re-rendering with unchanged props skips span memos; omitting value resets selection.
    trace.update({ label: "Time", spans, value: "b", elapsed: 10 });
    const afterRender = spanReads;
    trace.update({ label: "Time", spans, elapsed: 25 });
    const pressed = [
      netHost.querySelector("[aria-pressed=true] b")?.textContent,
      traceHost.querySelector("[aria-pressed=true] span")?.textContent,
    ];
    net.dispose();
    trace.dispose();
    return { nodeReads, afterRender, pressed };
  });
  assert.deepEqual(result.pressed, ["b", "a"]);
  assert.equal(result.nodeReads, 0);
  assert.equal(result.afterRender, 0);
});
