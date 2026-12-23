import { chromium } from "playwright";
import { PNG } from "pngjs";
import { writeFile, readFile, mkdir } from "node:fs/promises";
import assert from "node:assert/strict";
import { preview } from "../tools/preview.js";

const { server, url } = await preview();
const update = process.argv.includes("--update");
const errors = new Set();
let browser;
try {
  browser = await chromium.launch({
    channel: "chromium",
    args: ["--mute-audio"],
  });
  const page = await browser.newPage({
    reducedMotion: "reduce",
    timezoneId: "UTC",
    locale: "en-US",
  });
  page.setDefaultTimeout(5000);
  await page.route("**/*", (route) => {
    const request = route.request().url();
    if (request.startsWith(url)) return route.continue();
    errors.add("External request");
    return route.abort();
  });
  page.on("pageerror", (e) => errors.add(e.message));
  page.on("response", (r) => {
    if (r.status() >= 400) errors.add("Missing " + r.url().slice(url.length));
  });
  const button = (name) => page.getByRole("button", { name, exact: true });
  async function ready() {
    await page.locator("h1").waitFor();
    if (new URL(page.url()).hash === "#components")
      await page.locator(".example").first().waitFor();
    await page.evaluate(async () => {
      await document.fonts.ready;
      await new Promise((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(resolve)),
      );
    });
  }
  async function audit(label) {
    const issues = await page.evaluate(async () => {
      const result = await window.axe.run(document, {
        runOnly: {
          type: "tag",
          values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"],
        },
      });
      return result.violations.map(
        (v) =>
          v.id +
          " " +
          v.nodes
            .slice(0, 3)
            .map((n) => n.target.join(" "))
            .join(", "),
      );
    });
    for (const issue of issues) errors.add(label + " " + issue);
  }
  async function snapshot(name, mono) {
    const frame =
      name === "context-answer" || name === "context-validation"
        ? page.locator(".cs-grid")
        : page;
    const bytes = await frame.screenshot({ animations: "disabled" });
    const { width, height, data } = PNG.sync.read(bytes);
    if (mono) {
      let count = 0;
      for (let i = 0; i < data.length; i += 4)
        if (data[i] !== data[i + 1] || data[i] !== data[i + 2]) count++;
      if (count) errors.add(name + " chromatic pixels " + count);
    }
    if (!name) return;
    const target = "docs/previews/" + name + ".png";
    if (update) {
      await mkdir("docs/previews", { recursive: true });
      // The grain compresses better without PNG's adaptive row filters.
      const encode = (filterType) =>
        PNG.sync.write(
          { width, height, data },
          { colorType: mono ? 0 : 2, deflateStrategy: 0, filterType },
        );
      const plain = encode(0);
      const sub = mono ? encode(1) : plain;
      const compact = sub.length < plain.length ? sub : plain;
      assert.ok(
        PNG.sync.read(compact).data.equals(data),
        "Changed pixels in " + name,
      );
      await writeFile(target, compact.length < bytes.length ? compact : bytes);
      return;
    }
    const prev = PNG.sync.read(await readFile(target));
    assert.equal(prev.width, width);
    assert.equal(prev.height, height);
    let changed = 0;
    for (let i = 0; i < data.length; i += 4)
      if (
        Math.max(
          ...[0, 1, 2].map((k) => Math.abs(data[i + k] - prev.data[i + k])),
        ) > 32
      )
        changed++;
    if (changed > width * height * 0.012)
      errors.add("Snapshot drift " + name + " " + changed);
  }
  await page.goto(url);
  await ready();
  await page.addScriptTag({ path: "node_modules/axe-core/axe.min.js" });
  for (const width of [1320, 390]) {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 995 });
    for (const theme of ["Ink", "Pop", "Mono", "Night"]) {
      await button(theme).click();
      // A route switch moves a different control under the previous theme click.
      await page.mouse.move(0, 0);
      for (const [j, slug] of [
        "showcase",
        "records",
        "workshops",
        "components",
        "tokens",
        "guide",
        "admin",
        "jobs",
        "stock",
        "activity",
        "lab",
        "proof",
        "context",
      ].entries()) {
        await page.goto(url + "#" + slug);
        await ready();
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - window.innerWidth,
        );
        const label = [width, theme, slug].join(" ");
        if (overflow > 1) errors.add(label + " overflow " + overflow);
        await audit(label);
        const sample =
          ["Pop", "Mono", "Night"][j] === theme ||
          (theme === "Night" && (slug === "admin" || slug === "proof")) ||
          (theme === "Pop" && (slug === "lab" || slug === "context"))
            ? (width === 390 ? "mobile-" : "") + slug
            : null;
        if (sample || theme === "Mono")
          await snapshot(sample, theme === "Mono");
        if (sample === "context") {
          await button("Compact & test").click();
          await page.mouse.move(0, 0);
          await audit(label + " automatic recovery");
          await snapshot("context-recovery", false);
          await button("Focus on task").click();
          await page.mouse.move(0, 0);
          await audit(label + " task focus");
          await snapshot("context-focus", false);
          await page
            .locator(".cs-key button")
            .filter({ hasText: "Documents" })
            .click();
          await page.locator(".cs-follow summary").click();
          await button("Test short repair").click();
          assert.match(
            await page.locator(".cs-follow").innerText(),
            /Rolled back/,
          );
          await page.mouse.move(0, 0);
          await page
            .locator(".cs-grid")
            .evaluate((grid) => grid.scrollIntoView());
          await audit(label + " closing passage");
          await snapshot("context-answer", false);
          await button("Make room · Full window").click();
          await button("Recover & retest").click();
          await audit(label + " answer recovery");
          await button("Validate fresh question").click();
          await page.mouse.move(0, 0);
          await page
            .locator(".cs-grid")
            .evaluate((grid) => grid.scrollIntoView());
          await audit(label + " fresh question");
          await snapshot("context-validation", false);
          assert.match(
            await page.locator(".cs-follow").innerText(),
            /Retest passed/,
          );
        }
      }
      console.log("Checked", width, theme);
    }
  }
  await page.goto(url);
  await page.reload();
  await ready();
  assert.equal(
    await page.locator("html").getAttribute("data-theme"),
    "overprint-night",
  );
  await page.setViewportSize({ width: 1200, height: 840 });
  await button("View featured print").click();
  await button("Save print").click();
  await page.keyboard.press("Escape");
  assert.ok(
    await button("View featured print").evaluate(
      (e) => document.activeElement === e,
    ),
  );
  await button("Saved (1)").click();
  assert.equal(await page.locator(".print-card").count(), 1);
  const glass = () =>
    page
      .locator(".study .op-frost")
      .evaluate((el) => getComputedStyle(el).backdropFilter);
  assert.match(await glass(), /blur\(14px\)/);
  await page.emulateMedia({ forcedColors: "active" });
  assert.equal(await glass(), "none");
  await page.emulateMedia({ forcedColors: "none" });
  await page.locator(".study .op-node").nth(1).click();
  assert.match(
    await page.locator(".study-proof [role=status]").innerText(),
    /Cobalt blue/,
  );
  await page.keyboard.press("Control+k");
  await page.getByRole("dialog").getByText("Open Studio").click();
  await page.getByRole("button", { name: /Add Shape/ }).click();
  await button("My day (1)").click();
  assert.match(
    await page.getByRole("dialog").innerText(),
    /Shape and countershape/,
  );
  await button("Close").click();
  await page.goto(url + "#records");
  await page.locator(".track").nth(1).click();
  await button("Play preview").click();
  await button("Stop preview").click();
  await page.goto(url + "#components");
  const paper = page.getByRole("switch", { name: "Paper", exact: true });
  const finish = () =>
    page.evaluate(() =>
      getComputedStyle(document.body, "::after").backgroundImage.startsWith(
        "url(",
      ),
    );
  assert.ok(await finish());
  await paper.uncheck();
  assert.equal(await finish(), false);
  await paper.check();
  await button("Night").click();
  assert.equal(
    await page
      .locator('.op-button[data-tone="primary"]')
      .first()
      .evaluate((el) => getComputedStyle(el).backgroundColor),
    "rgb(223, 187, 251)",
  );

  const search = page.getByRole("combobox", { name: "Search commands" });
  await button("Search… ⌘ K · Open command palette").click();
  await page.addScriptTag({ path: "node_modules/axe-core/axe.min.js" });
  await audit("Command palette");
  const backdrop = () =>
    page
      .locator("dialog[open]")
      .evaluate((el) => getComputedStyle(el, "::backdrop").animationName);
  assert.equal(await backdrop(), "none");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  assert.equal(await backdrop(), "op-fog");
  await page.emulateMedia({ reducedMotion: "reduce" });
  assert.ok(await search.evaluate((n) => n === document.activeElement));
  await search.fill("xxxyyyzzz");
  await page.getByText(/No matches/).waitFor();
  await page.keyboard.press("Escape");
  assert.ok(
    await button("Search… ⌘ K · Open command palette").evaluate(
      (n) => n === document.activeElement,
    ),
  );
  await page.keyboard.press("Meta+k");
  assert.equal(await search.inputValue(), "");
  await search.fill("theme");
  await search.press("ArrowDown");
  assert.equal(
    await page
      .getByRole("listbox", { name: "Commands" })
      .getByRole("option", { selected: true })
      .innerText()
      .then((t) => t.split(/\s+/).slice(0, 2).join(" ")),
    "Use Mono",
  );
  await search.press("Enter");
  assert.equal(
    await page.locator("html").getAttribute("data-theme"),
    "overprint-mono",
  );
  await button("Night").click();
  await button("Try palette · 0").click();
  await search.press("Enter");
  await button("Try palette · 1").waitFor();
  await button("Add proof · 0").click();
  await button("Add proof · 1").waitFor();
  const density = page.getByRole("switch", { name: "Compact", exact: true });
  const metrics = () =>
    page.evaluate(() => [
      document.body.scrollHeight,
      ...[".example", ".op-panel", ".op-input", ".op-table td"].map(
        (s) => document.querySelector(s).getBoundingClientRect().height,
      ),
      parseFloat(getComputedStyle(document.querySelector(".op-stack")).gap),
    ]);
  for (const width of [1200, 390]) {
    await page.setViewportSize({ width, height: 840 });
    // NetworkGraph fits its canvas in a ResizeObserver after layout.
    await ready();
    const roomy = await metrics();
    await density.check();
    await ready();
    const compact = await metrics();
    assert.ok(
      compact.every((n, i) => n < roomy[i]) && compact[0] < roomy[0] * 0.82,
      JSON.stringify({ roomy, compact }),
    );
    await density.uncheck();
    await ready();
    assert.deepEqual(await metrics(), roomy);
    await button("Add proof · 1").waitFor();
  }
  await density.check();
  await page.reload();
  await ready();
  assert.ok(await density.isChecked());
  await density.uncheck();
  await page.setViewportSize({ width: 1200, height: 840 });
  await page.getByRole("tab", { name: "Size" }).focus();
  await page.keyboard.press("ArrowRight");
  assert.equal(
    await page
      .getByRole("tab", { name: "Weight" })
      .getAttribute("aria-selected"),
    "true",
  );
  const sample = page.getByRole("slider", { name: "Print run sample" });
  await sample.focus();
  await sample.press("ArrowLeft");
  assert.match(await sample.getAttribute("aria-valuetext"), /Th · 0 sheets/);
  await sample.press("ArrowLeft");
  assert.match(await sample.getAttribute("aria-valuetext"), /We · n\/a/);
  await button("Bars").click();
  assert.equal(await page.locator(".op-column").count(), 4);
  await button("Line").click();
  const basicChart = page.locator('[data-name="Chart"]');
  assert.equal(await basicChart.locator(".op-chart table").count(), 0);
  await basicChart.locator(".op-chart summary").click();
  await basicChart.getByRole("cell", { name: "n/a", exact: true }).waitFor();
  const stacked = page.locator('[data-name="StackedChart"]');
  await stacked.locator(".op-chart summary").click();
  const incomplete = stacked.getByRole("row", { name: /Jun 6 / });
  assert.equal(await incomplete.getByRole("rowheader").textContent(), "Jun 6");
  assert.deepEqual(await incomplete.getByRole("cell").allTextContents(), [
    "14",
    "Missing",
    "2",
    "Missing",
  ]);
  await stacked.getByRole("button", { name: "Show shares" }).click();
  assert.equal(
    await stacked.locator(".op-scale span").first().textContent(),
    "100%",
  );
  assert.equal(
    await incomplete.getByRole("cell").last().textContent(),
    "Missing",
  );
  await button("Mark ready").click();
  await button("Dismiss").click();
  await button("Paper notes").click();
  await page.locator(".op-popover:popover-open").waitFor();
  await page.keyboard.press("Escape");
  await page.locator(".op-popover").waitFor({ state: "hidden" });
  await button("What is gsm?").focus();
  await page.getByRole("tooltip").waitFor();
  await page.keyboard.press("Escape");
  await page.locator("[role=tooltip]").waitFor({ state: "hidden" });
  await page.locator(".op-details summary").click();
  await page.locator(".op-details[open]").waitFor();
  await button("AI tools").click();
  assert.equal(new URL(page.url()).searchParams.get("group"), "ai");
  assert.deepEqual(await page.locator(".example h2").allTextContents(), [
    "NetworkGraph",
    "TraceWaterfall",
    "ContextMeter",
    "EvalMatrix",
  ]);
  await page.getByLabel("Find a component").fill("Switch");
  assert.equal(await page.locator(".example").count(), 0);
  await button("Clear filters").click();
  assert.equal(new URL(page.url()).searchParams.has("group"), false);
  await button("AI tools").click();
  await page.getByLabel("Find a component").fill("TraceWaterfall");
  const span = page.locator(".op-span").nth(2);
  await span.press("Enter");
  assert.match(
    await page.locator(".op-trace-note").innerText(),
    /Lookup · 22 → 58 ms/,
  );
  assert.equal(await span.getAttribute("aria-pressed"), "true");
  await page.getByLabel("Find a component").fill("ContextMeter");
  assert.equal(
    await page.locator(".op-budget-note").innerText(),
    "512 tokens remaining",
  );
  await button("Include history").click();
  assert.equal(
    await page.locator(".op-budget-note").innerText(),
    "256 tokens over limit",
  );
  await page.getByLabel("Find a component").fill("EvalMatrix");
  const cells = page.locator(".op-score");
  await cells.first().focus();
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("Enter");
  assert.equal(await cells.nth(1).getAttribute("aria-pressed"), "true");
  assert.equal(await cells.nth(2).innerText(), "—");
  assert.equal(await cells.nth(3).innerText(), "0%");
  await page.getByLabel("Find a component").fill("NetworkGraph");
  const net = page.locator(".op-network");
  assert.equal(await net.locator(".op-node").count(), 4);
  const snippet = page.locator('[data-name="NetworkGraph"] .kit-code');
  await snippet.locator("summary").click();
  for (const host of ["React", "Vue", "Svelte", "Solid"]) {
    await snippet.getByRole("button", { name: host, exact: true }).click();
    assert.ok(
      (await snippet.locator("code").textContent()).includes(
        "overprint/" + host.toLowerCase(),
      ),
    );
  }
  const code = await snippet.locator("code").textContent();
  assert.match(code, /export default function NetworkGraphExample/);
  assert.match(code, /createSignal\("a"\)/);
  const copyButton = button("Copy JSX for NetworkGraph");
  // Exercise success and permission refusal without touching the OS clipboard.
  await page.evaluate(() =>
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: {
        writeText: async (text) => {
          window.copied = text;
        },
      },
    }),
  );
  await copyButton.click();
  await snippet.getByText("Copied", { exact: true }).waitFor();
  assert.equal(await page.evaluate(() => window.copied), code);
  await page.evaluate(() => {
    navigator.clipboard.writeText = async () => {
      throw new Error("Denied");
    };
  });
  await copyButton.click();
  await snippet.getByText(/Ctrl\+C to copy/).waitFor();
  assert.equal(
    await page.evaluate(() => window.getSelection().getRangeAt(0).toString()),
    code,
  );
  await page.evaluate(() => delete navigator.clipboard);
  await snippet.locator("summary").click();
  await net.locator(".op-node").first().focus();
  await page.keyboard.press("ArrowRight");
  assert.match(
    await net.locator(".op-node[aria-pressed=true]").innerText(),
    /Search/,
  );
  await net.locator("summary").click();
  assert.match(await net.locator("ul").innerText(), /Search → Rank/);
  await button("Orbit").click();
  await button("Zoom in").click();
  await button("Reset").click();
  assert.equal(await net.locator(".op-link").count(), 4);
  await button("Flow").click();
  await page.getByLabel("Find a component").fill("");
  await page.keyboard.press("Control+k");
  await search.fill("component switch");
  await search.press("Enter");
  assert.equal(
    await page.getByLabel("Find a component").inputValue(),
    "Switch",
  );
  assert.equal(await page.locator("article").count(), 1);
  await page.getByLabel("Show sold editions").check();
  assert.equal(
    await page
      .locator(".op-button")
      .first()
      .evaluate((n) => getComputedStyle(n).transitionDuration),
    "0s",
  );

  await page.goto(url + "?theme=night#admin");
  await page.locator(".metrics").waitFor();
  assert.equal(
    await page.locator("html").getAttribute("data-theme"),
    "overprint-night",
  );
  await button("Collapse sidebar").click();
  await button("Expand sidebar").click();
  const count = async (i) =>
    Number(
      (await page.locator(".stat strong").nth(i).innerText()).replaceAll(
        ",",
        "",
      ),
    );

  const before = await page.locator(".queue tbody tr").first().boundingBox();
  await density.check();
  assert.ok(
    (await page.locator(".queue tbody tr").first().boundingBox()).height <
      before.height,
  );
  await density.uncheck();
  const sheets = await count(0);
  const n = await count(1);
  const originalPlot = await page
    .locator(".chart-panel .op-graph")
    .elementHandle();
  await button("7D").click();
  assert.ok(await originalPlot.evaluate((n) => n.isConnected));
  assert.equal(
    await page.locator("main").evaluate((el) => el.getAnimations().length),
    0,
  );
  assert.ok((await count(0)) < sheets);
  await page.locator(".stat").nth(1).click();
  await button("Bars").click();
  assert.equal(await page.locator(".op-column").count(), 7);
  await button("30D").click();
  assert.equal(await page.locator(".op-column").count(), 30);
  await button("14D").click();
  await button("Line").click();
  const chart = page.locator(".op-graph");
  await chart.hover({ position: { x: 1, y: 20 } });
  assert.match(await page.locator(".op-reading").innerText(), /30 May/);
  const job = page.getByRole("dialog");
  await page.keyboard.press("Meta+k");
  await page.getByRole("combobox", { name: "Search commands" }).fill("new job");
  await page.keyboard.press("Enter");
  await job.getByLabel("Job title").fill("Dot & line");
  await job.getByLabel("Sheets").fill("315");
  await button("Create job").click();
  assert.equal(await count(0), sheets + 315);
  assert.equal(await count(1), n + 1);
  await page.getByRole("button", { name: /Dot & line/ }).click();
  await job.getByLabel("Status").selectOption("Printing");
  await button("Save changes").click();
  await page.getByLabel("Search jobs").fill("Dot & line");
  assert.equal(await page.locator(".queue tbody tr").count(), 1);
  assert.equal(await page.locator(".stage").innerText(), "Printing");
  await page.getByLabel("Select page").check();
  await page.getByLabel("Move selected jobs to").selectOption("Complete");
  await button("Apply").click();
  assert.equal(await page.locator(".stage").innerText(), "Complete");
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    button("Export matching jobs as CSV").click(),
  ]);
  const csv = await readFile(await download.path(), "utf8");
  assert.equal(csv.split("\r\n").length, 2);
  assert.match(csv, /Dot & line.*315.*Complete/);
  await page.getByLabel("Search jobs").fill("never matches");
  await button("Clear filters").click();
  await page.locator(".key-list button").first().click();
  assert.ok(
    (await page.locator(".stage").allInnerTexts()).every((s) => s === "Queued"),
  );
  await page.getByLabel("Filter by status").selectOption("");
  await button("Next").click();
  await button("Previous").click();
  await button("Sheets").click();
  await page.getByRole("link", { name: "Paper stock" }).click();
  await button("Receive 500 sheets").first().click();
  await page.getByText("2140 / 2500", { exact: true }).waitFor();
  await page.setViewportSize({ width: 390, height: 844 });
  await button("Open navigation").click();
  await page.getByRole("link", { name: "Activity" }).click();
  const activity = page.getByRole("main", { name: "Activity" });
  await activity.getByText(/Received 500/).waitFor();
  await activity.getByText(/Created .*Dot & line/).waitFor();
  await page
    .locator('[role="status"].op-sr-only')
    .filter({ hasText: /Received 500/ })
    .waitFor({ state: "attached" });
  await button("Open navigation").click();
  await page.getByRole("link", { name: "Print jobs" }).click();
  await page.getByRole("button", { name: /Dot & line/ }).click();
  await page.keyboard.press("Escape");
  await page.getByRole("dialog").waitFor({ state: "hidden" });

  await page.setViewportSize({ width: 1240, height: 900 });
  await page.goto(url + "#lab");
  await page.locator(".lab").waitFor();
  const inspect = page.locator(".lab-inspector h2");
  const graphNodes = page.locator(".lab .op-node");
  await graphNodes.nth(2).click();
  assert.equal(await inspect.innerText(), "Search");
  assert.equal(
    await page
      .locator(".lab .op-span[aria-pressed=true]")
      .first()
      .evaluate((el) => el.firstElementChild.innerText),
    "Search",
  );
  await page.locator(".lab .op-span").nth(4).click();
  assert.equal(await inspect.innerText(), "Caption");
  await button("Replay").click();
  await button("Pause").click();
  const playhead = page.getByRole("slider", { name: "Run playhead" });
  await playhead.press("Home");
  assert.equal(await graphNodes.nth(4).getAttribute("data-state"), "idle");
  // Park inside the parallel steps to check motion without racing playback.
  await playhead.press("PageUp");
  const transfer = () =>
    page
      .locator(".lab .op-link[data-running=true]")
      .first()
      .evaluate((el) => getComputedStyle(el).animationName);
  assert.equal(await transfer(), "none");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  assert.equal(await transfer(), "op-transfer");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await playhead.press("End");
  assert.equal(await graphNodes.nth(4).getAttribute("data-state"), "done");
  await page.locator(".lab .op-score").first().click();
  assert.equal(await button("Baseline").getAttribute("aria-pressed"), "true");
  assert.match(await page.locator(".step-copy").innerText(), /study of curves/);
  await button("Revised").click();
  assert.match(await page.locator(".step-copy").innerText(), /contour lines/);
  await button("Orbit").click();
  await button("Flow").click();

  const baseSettings = () =>
    page.evaluate(() => [
      localStorage.getItem("overprint"),
      localStorage.getItem("overprint-compact"),
      localStorage.getItem("overprint-paper"),
    ]);
  const initialSettings = await baseSettings();
  await page.goto(url + "?layout=press&theme=pop#admin");
  await ready();
  await page.addScriptTag({ path: "node_modules/axe-core/axe.min.js" });
  const choose = (key) =>
    page.getByRole("button", { name: new RegExp("^" + key + "$", "i") });
  const comparison = page.getByRole("group", { name: "Compare layouts" });
  const squares = page.locator(".impressions i");
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 900 });
    for (const theme of ["Ink", "Pop", "Mono", "Night"]) {
      await choose(theme).click();
      await ready();
      await audit("Press " + theme + " " + width);
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
      assert.equal(await squares.count(), await count(1));
      if (theme === "Mono") await snapshot(null, true);
    }
  }
  await choose("30D").click();
  assert.equal(await squares.count(), await count(1));
  await choose("Line").click();
  await page.getByLabel("Search jobs").fill("Cotton");
  const ids = await page.locator(".job-name").allTextContents();
  assert.ok(ids.length);
  await comparison.getByRole("button", { name: /cards/i }).click();
  assert.equal(await squares.count(), 0);
  await page.locator(".donut").waitFor();
  assert.deepEqual(await page.locator(".job-name").allTextContents(), ids);
  assert.equal(new URL(page.url()).searchParams.get("layout"), "cards");
  await choose("Press").click();
  assert.equal(await squares.count(), await count(1));
  assert.equal(await page.getByLabel("Search jobs").inputValue(), "Cotton");
  await page.locator(".key-list button").first().click();
  assert.equal(await page.locator(".stage").first().innerText(), "Queued");
  await page.keyboard.press("Meta+k");
  await page
    .getByRole("combobox", { name: "Search commands" })
    .fill("components");
  await page.keyboard.press("Enter");
  await page.getByLabel("Find a component").waitFor();
  await audit("Press library");
  assert.ok(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  );

  await choose("Pop").click();
  await page.getByRole("switch", { name: "Compact", exact: true }).check();
  await page.getByRole("switch", { name: "Paper", exact: true }).uncheck();
  assert.deepEqual(await baseSettings(), initialSettings);
  await page.goto(url + "?layout=press&group=ai&theme=night#components");
  await ready();
  assert.equal(await choose("AI tools").getAttribute("aria-pressed"), "true");
  assert.equal(await page.locator(".example").count(), 4);
  const canvas = page.locator(".op-net-viewport");
  assert.ok(await canvas.evaluate((n) => n.clientWidth === n.scrollWidth));
  await page.goto(url + "native.html");
  await page.getByLabel("Add a sleeve").check();
  assert.equal(await page.locator("script").count(), 0);
  await page.addScriptTag({ path: "node_modules/axe-core/axe.min.js" });
  await audit("native");
  assert.deepEqual([...errors], []);
  console.log(
    "104 default views, 8 Press views, layout comparison, native page, snapshots, scope, navigation, audio, focus and state passed",
  );
} finally {
  await browser?.close();
  server.close();
}
