import test, { before, after } from "node:test";
import assert from "node:assert/strict";
import { chromium, webkit } from "playwright";
import { preview } from "../tools/preview.js";

// The gallery's desktop snapshots resize the viewport without enabling touch.
const engine = process.env.WEBKIT_PATH ? webkit : chromium;
let server, url, browser;
before(async () => {
  ({ server, url } = await preview());
  browser = await engine.launch(
    engine === chromium
      ? { channel: "chromium", args: ["--mute-audio"] }
      : { executablePath: process.env.WEBKIT_PATH },
  );
});
after(async () => {
  server?.close();
  await browser?.close();
});
const mobile = (name, run, options = {}) =>
  test(name, options, async (t) => {
    const page = await browser.newPage({
      viewport: { width: 320, height: 568 },
      isMobile: true,
      hasTouch: true,
      reducedMotion: "reduce",
    });
    t.after(() => page.close());
    page.setDefaultTimeout(6000);
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    const button = (name) => page.getByRole("button", { name, exact: true });
    const go = async (route) => {
      await page.goto(url + route);
      await page.locator("h1").waitFor();
      await page.evaluate(async () => {
        await document.fonts.ready;
        await new Promise((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(resolve)),
        );
      });
    };
    await run({ page, go, button });
    assert.deepEqual(errors, []);
  });
async function target(control, minWidth, minHeight) {
  const box = await control.boundingBox();
  assert.ok(
    box && box.width >= minWidth && box.height >= minHeight,
    JSON.stringify(box),
  );
}

async function swipe(page, x, y, dx, dy) {
  const session = await page.context().newCDPSession(page);
  try {
    const touch = (type, i) =>
      session.send("Input.dispatchTouchEvent", {
        type,
        touchPoints:
          type === "touchEnd"
            ? []
            : [{ x: x + (dx * i) / 10, y: y + (dy * i) / 10 }],
      });
    await touch("touchStart", 0);
    for (let i = 1; i <= 10; i++) {
      await touch("touchMove", i);
      await page.evaluate(() => new Promise((r) => requestAnimationFrame(r)));
    }
    await page.waitForTimeout(100);
    await touch("touchEnd", 10);
    await page.evaluate(
      () =>
        new Promise((r) =>
          requestAnimationFrame(() => requestAnimationFrame(r)),
        ),
    );
  } finally {
    await session.detach();
  }
}

mobile(
  "Lab settles after rotation without resize errors and keeps graph tools reachable",
  async ({ go, page, button }) => {
    await go("#lab");
    for (const [width, height] of [
      [568, 320],
      [320, 568],
    ]) {
      await page.setViewportSize({ width, height });
      await button("Orbit").tap();
      await button("Flow").tap();
      await button("Zoom in").tap();
      await button("Reset").tap();
      await button("Baseline").tap();
      await button("Revised").tap();
      await page.waitForFunction(
        () => document.querySelector(".op-net-viewport").clientWidth > 0,
      );
    }
  },
);

mobile(
  "showcase navigation has room to tap Lab at 320px",
  async ({ go, page }) => {
    await go("#records");
    const link = page.locator('.head a[href="#lab"]');
    await target(link, 32, 36);
    await link.tap({ position: { x: 3, y: 18 } });
    await page.locator(".lab").waitFor();
  },
);

mobile(
  "workspace toolbar targets stay separated in compact and comparison views",
  async ({ go, page, button }) => {
    for (const route of ["#jobs", "?layout=press#jobs", "?layout=cards#jobs"]) {
      await go(route);
      for (const density of ["regular", "compact"]) {
        const menu = button("Open navigation");
        await target(menu, 36, 36);
        await target(page.locator(".inbox-trigger"), 36, 36);
        await target(button("Night"), 32, 32);
        await target(button("Ink"), 32, 32);
        await target(page.locator(".launch"), 36, 36);
        assert.ok(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= 320,
          ),
        );
        await page.getByRole("switch", { name: "Compact" }).tap();
      }
    }
  },
);

mobile(
  "queue checkboxes toggle from their edges without opening a job",
  async ({ go, page }) => {
    await go("#jobs");
    const all = page.getByLabel("Select page"),
      first = page.getByLabel(/^Select job /).first();
    for (const box of [all, first]) await target(box, 28, 28);
    const before = await first.boundingBox();
    await first.tap({ position: { x: 3, y: 4 } });
    assert.ok(await first.isChecked());
    assert.deepEqual(await first.boundingBox(), before);
    assert.ok(await all.evaluate((el) => el.indeterminate));
    await all.tap();
    assert.ok(await all.isChecked());
    assert.deepEqual(await first.boundingBox(), before);
    await all.tap();
    assert.equal(await first.isChecked(), false);
    assert.equal(await page.locator("dialog[open]").count(), 0);
  },
);

mobile(
  "overview filters hold their position during selection and empty searches",
  async ({ go, page }) => {
    await go("#admin");
    const queue = page.locator(".queue");
    const top = () =>
      queue.evaluate(
        (el) =>
          el.querySelector(".filters").getBoundingClientRect().top -
          el.getBoundingClientRect().top,
      );
    const start = await top();
    const select = page.getByLabel("Select page");
    await select.tap();
    assert.equal(await top(), start);
    await select.tap();
    await page.getByLabel("Search jobs").fill("no matching title");
    assert.equal(
      await page.getByRole("button", { name: "More columns" }).count(),
      0,
    );
    assert.equal(await top(), start);
  },
);

mobile(
  "mobile job filters and editor use readable fields and save a draft",
  async ({ go, page, button }) => {
    await go("#jobs");
    await button("New job").tap();
    const dialog = page.getByRole("dialog");
    for (const el of await page
      .locator(".filters .op-input,dialog[open] .op-input")
      .all()) {
      assert.ok(
        await el.evaluate(
          (e) => parseFloat(getComputedStyle(e).fontSize) >= 16,
        ),
      );
    }
    const title = dialog.getByLabel("Job title");
    await title.tap();
    await title.fill("   ");
    await dialog.getByLabel("Sheets").tap();
    await dialog.getByText(/Spaces alone/).waitFor();
    assert.ok(await button("Create job").isDisabled());
    await title.fill("Synthetic proof");
    await button("Create job").tap();
    await page
      .locator(".job-name")
      .filter({ hasText: "Synthetic proof" })
      .waitFor();
    assert.equal(
      await page.evaluate(() => document.documentElement.scrollWidth),
      320,
    );
  },
);

mobile(
  "a swipe outside navigation leaves the background in place",
  async ({ go, page, button }) => {
    await go("#jobs");
    await page.evaluate(() => scrollTo(0, 380));
    await button("Open navigation").tap();
    await swipe(page, 6, 490, 0, -330);
    assert.equal(await page.evaluate(() => scrollY), 380);
    await button("Close").tap();
    await swipe(page, 7, 490, 0, -230);
    assert.ok(await page.evaluate(() => scrollY > 380));
  },
  { skip: engine !== chromium && "Touch swipes use Chromium's input protocol" },
);

mobile(
  "reselecting a workspace page returns to its start and focuses main",
  async ({ go, page, button }) => {
    await go("#jobs");
    await page.evaluate(() => scrollTo(0, 380));
    await button("Open navigation").tap();
    await page.locator('dialog[open] a[href="#jobs"]').tap();
    await page.locator("main:focus").waitFor();
    assert.equal(await page.evaluate(() => scrollY), 0);
    await page.evaluate(() => scrollTo(0, 380));
    await page.locator(".launch").tap();
    await page.getByRole("option", { name: /Print jobs/ }).tap();
    await page.locator("main:focus").waitFor();
    assert.equal(await page.evaluate(() => scrollY), 0);
  },
);

mobile(
  "closing a tapped overlay restores its actual opener",
  async ({ go, page, button }) => {
    await go("#jobs");
    for (const opener of [
      button("Open navigation"),
      page.locator(".inbox-trigger"),
      page.locator(".launch"),
      button("New job"),
      page.locator(".job-name").first(),
    ]) {
      await opener.tap();
      await button("Close").tap();
      assert.ok(
        await opener.evaluate((el) => el === document.activeElement),
        await opener.innerText(),
      );
    }
  },
);

mobile(
  "prints, records and workshops retain selections and return focus after taps",
  async ({ go, page, button }) => {
    await go("#showcase");
    const featured = button("View featured print");
    await featured.tap();
    await button("Save print").tap();
    await button("Close").tap();
    assert.ok(await featured.evaluate((e) => e === document.activeElement));
    await button("Saved (1)").tap();
    assert.equal(await page.locator(".print-card").count(), 1);
    await page.getByRole("link", { name: "Side B", exact: true }).tap();
    const track = page.locator(".track").nth(1);
    await track.tap();
    assert.equal(await track.getAttribute("aria-pressed"), "true");
    await button("Play preview").tap();
    await button("Stop preview").tap();
    await page.getByRole("link", { name: "Open Studio", exact: true }).tap();
    await button("Print").tap();
    await button("Add A second impression").tap();
    const schedule = button("My day (1)");
    await schedule.tap();
    await page
      .getByRole("dialog")
      .getByText(/A second impression/)
      .waitFor();
    await button("Close").tap();
    assert.ok(await schedule.evaluate((e) => e === document.activeElement));
  },
);

mobile(
  "command search and results share one scroll surface in landscape",
  async ({ go, page, button }) => {
    await page.setViewportSize({ width: 568, height: 320 });
    await go("#admin");
    await page.locator(".launch").tap();
    const search = page.getByRole("combobox", { name: "Search commands" });
    assert.ok(await search.evaluate((el) => el === document.activeElement));
    const dialog = page.getByRole("dialog");
    assert.ok(
      await dialog.evaluate((el) => el.scrollHeight <= el.clientHeight + 1),
    );
    assert.ok(
      await dialog
        .getByRole("listbox")
        .evaluate(
          (el) => el.scrollHeight > el.clientHeight && el.clientHeight >= 80,
        ),
    );
    await search.fill("Run explorer");
    await page.getByRole("option", { name: /Run explorer/ }).tap();
    await page.locator(".lab").waitFor();
    assert.equal(await page.evaluate(() => scrollY), 0);
  },
);

mobile(
  "run and graph controls have touch-sized targets in both densities",
  async ({ page, go, button }) => {
    await go("#lab");
    for (const compact of [false, true]) {
      if (compact) await page.getByRole("switch", { name: "Compact" }).tap();
      for (const name of [
        "Baseline",
        "Revised",
        "Zoom in",
        "Zoom out",
        "Flow",
        "Orbit",
        "Reset",
      ]) {
        await target(button(name), 36, 36);
      }
      await button("Replay").tap();
      await button("Pause").tap();
      await page.getByLabel("Run playhead").tap();
      await button("Baseline").tap();
      await button("Revised").tap();
    }
  },
);

mobile(
  "touch pans expose Lab nodes, scores and sortable columns without moving the page sideways",
  async ({ go, page, button }) => {
    async function reveal(view, control) {
      await view.evaluate((e) =>
        scrollBy(0, e.getBoundingClientRect().top - 130),
      );
      const { x, y, width } = await view.boundingBox();
      const before = await control.boundingBox();
      assert.ok(before.x + before.width > x + width);
      await swipe(page, x + width - 12, y + 42, 48 - width, 0);
      assert.ok(await view.evaluate((el) => el.scrollLeft > 0));
      const after = await control.boundingBox();
      if (after.x + after.width > x + width)
        await swipe(page, x + width - 12, y + 42, 48 - width, 0);
      const box = await control.boundingBox();
      assert.ok(box.x >= x && box.x + box.width <= x + width);
      assert.equal(await page.evaluate(() => scrollX), 0);
      await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
    }
    await go("#lab");
    await reveal(
      page.locator(".op-net-viewport"),
      page.locator('.op-node[title="Contours"]'),
    );
    assert.equal(
      await page.locator(".lab-inspector h2").innerText(),
      "Contours",
    );
    await reveal(
      page.locator(".op-score-wrap"),
      page.locator(".op-score").nth(2),
    );
    assert.equal(await button("Baseline").getAttribute("aria-pressed"), "true");
    await go("#jobs");
    await reveal(page.locator(".queue .op-scroll"), button("Sheets"));
    assert.match(
      await page.locator('th[aria-sort="descending"]').innerText(),
      /^Sheets/,
    );
  },
  { skip: engine !== chromium && "Touch swipes use Chromium's input protocol" },
);

mobile(
  "offline status leaves the showcase command button visible after a cached reload",
  async ({ go, page, button }) => {
    await go("?theme=night#jobs");
    await page.locator(".inbox-trigger").tap();
    await page.getByRole("switch", { name: "Keep available offline" }).tap();
    await page.getByText(/Ready offline/).waitFor();
    await page.context().setOffline(true);
    await page.reload();
    const banner = page.getByText(/Offline · Sample data/);
    await banner.waitFor();
    assert.equal(
      await page.locator("html").getAttribute("data-theme"),
      "overprint-night",
    );
    await button("Open navigation").tap();
    await page.locator('dialog[open] a[href="#showcase"]').tap();
    const jump = page.locator("footer button");
    await jump.waitFor();
    await page.evaluate(() =>
      scrollTo(0, document.documentElement.scrollHeight),
    );
    const box = await jump.boundingBox(),
      notice = await banner.boundingBox();
    assert.ok(box.y + box.height <= notice.y);
    assert.ok(notice.y + notice.height <= 568);
    await jump.tap();
    await page.getByRole("combobox", { name: "Search commands" }).waitFor();
    await button("Close").tap();
    await page.context().setOffline(false);
    await banner.waitFor({ state: "hidden" });
  },
  {
    skip: engine !== chromium && "Offline reload uses Chromium service workers",
  },
);

mobile(
  "themes, back and forward navigation survive rotation and a scrolled drawer",
  async ({ go, page, button }) => {
    await go("#jobs");
    for (const [width, height, theme] of [
      [320, 568, "Night"],
      [360, 740, "Mono"],
      [375, 667, "Pop"],
      [390, 844, "Night"],
      [412, 915, "Mono"],
      [430, 932, "Pop"],
      [844, 390, "Night"],
    ]) {
      await page.setViewportSize({ width, height });
      await button(theme).tap();
      assert.equal(
        await page.locator("html").getAttribute("data-theme"),
        "overprint-" + theme.toLowerCase(),
      );
      assert.equal(
        await page.evaluate(() => document.documentElement.scrollWidth),
        width,
      );
    }
    await page.evaluate(() => scrollTo(0, 400));
    await button("Open navigation").tap();
    await page.locator('dialog[open] a[href="#guide"]').tap();
    await page.locator('main[aria-label="Guide"]:focus').waitFor();
    assert.equal(await page.evaluate(() => scrollY), 0);
    assert.equal(await page.locator("dialog[open]").count(), 0);
    await page.goBack();
    await page.locator('main[aria-label="Print jobs"]').waitFor();
    await page.goForward();
    await page.locator('main[aria-label="Guide"]').waitFor();
    await page.setViewportSize({ width: 320, height: 568 });
    await page.evaluate(() =>
      scrollTo(0, document.documentElement.scrollHeight),
    );
    await button("Open navigation").tap();
    await page.locator('dialog[open] a[href="#lab"]').tap();
    await page.locator(".lab").waitFor();
    assert.equal(await page.evaluate(() => scrollY), 0);
    await page.reload();
    await page.locator(".lab").waitFor();
    assert.equal(await button("Night").getAttribute("aria-pressed"), "true");
  },
);

mobile(
  "panning a queue keeps each job next to its count and status",
  async ({ go, page, button }) => {
    for (const layout of ["cards", "press"]) {
      await go("?layout=" + layout + "#jobs");
      for (const width of [320, 390]) {
        await page.setViewportSize({ width, height: 768 });
        for (const compact of [false, true]) {
          await page
            .getByRole("switch", { name: "Compact" })
            .setChecked(compact);
          const view = page.locator(".queue .op-scroll");
          await button("More columns").tap();
          if (width === 320) {
            const booked = await button("Booked").boundingBox();
            const job = await view.locator(".op-key").first().boundingBox();
            assert.ok(booked.x >= job.x + job.width - 1);
            await button("More columns").tap();
          }
          await button("First columns").waitFor();
          const bounds = await view.evaluate((el) => {
            const box = el.getBoundingClientRect();
            return Array.from(el.querySelectorAll("tr"), (row) => {
              const key = row.querySelector(".op-key").getBoundingClientRect();
              const count = row
                .querySelector(".op-number")
                .getBoundingClientRect();
              const stage = row
                .querySelector(".stage,th:last-child button")
                .getBoundingClientRect();
              return {
                start: key.left - box.left,
                gap: count.left - key.right,
                end: box.right - stage.right,
              };
            });
          });
          for (const { start, gap, end } of bounds) {
            assert.ok(
              Math.abs(start) <= 1 && Math.abs(gap) <= 1 && end >= -1,
              JSON.stringify({ layout, width, compact, start, gap, end }),
            );
          }
          await button("Status").tap();
          assert.ok(
            await page.locator("th[aria-sort]").getByText("Status").isVisible(),
          );
          await button("First columns").tap();
          assert.equal(await view.evaluate((el) => el.scrollLeft), 0);
        }
      }
    }
  },
);

mobile(
  "Context Surgeon compares summaries and protects pinned evidence",
  async ({ go, page, button }) => {
    await go("#showcase");
    await page
      .getByRole("link", { name: "Context Surgeon", exact: true })
      .tap();
    const matrix = page.locator(".op-scores tbody");
    const retained = page.locator(".cs-rule [role=status]");
    const count = page.locator(".cs-number strong").first();
    assert.equal(await count.innerText(), "94,216");
    await page.getByLabel("Recovery target").selectOption("0");
    await button("Compact & test").tap();
    assert.equal(await count.innerText(), "16,648");
    assert.match(await retained.innerText(), /3 \/ 5/);
    const lost = matrix.locator("tr").nth(1).locator("button").last();
    await lost.focus();
    await page.keyboard.press("Enter");
    assert.match(await page.locator(".cs-answers").innerText(), /production/);
    await page.getByRole("button", { name: /Restore fact/ }).tap();
    assert.match(await retained.innerText(), /4 \/ 5/);
    assert.doesNotMatch(
      await page.locator(".cs-detail p").first().innerText(),
      /production/,
    );
    await button("Undo").tap();
    assert.match(await retained.innerText(), /3 \/ 5/);
    await button("Pin").tap();
    await button("Compact & test").tap();
    assert.match(await retained.innerText(), /4 \/ 5/);
    await page.locator(".cs-key button").first().tap();
    await button("Cut").tap();
    await button("Restore & pin source").tap();
    assert.match(await retained.innerText(), /5 \/ 5/);
    await page.getByLabel("Scenario").selectOption("1");
    assert.match(await matrix.innerText(), /How many copies/);
    await button("Compact & test").tap();
    await button("Reset").tap();
    assert.match(await retained.innerText(), /5 \/ 5/);
  },
);

mobile(
  "Context Surgeon recovers corrections first and uses remaining room for failed checks",
  async ({ go, page, button }) => {
    await go("#context");
    const budget = page.getByLabel("Recovery target");
    const recover = button("Recover to target");
    const retained = page.locator(".cs-rule [role=status]");
    const count = page.locator(".cs-number strong").first();
    const note = page.locator(".cs-recovery [role=status]");
    const auto = page.locator(".cs-number").last().locator("span");
    for (const [i, correction] of [
      "staging only",
      "50 copies",
      "Friday",
    ].entries()) {
      await page.getByLabel("Scenario").selectOption(String(i));
      assert.equal(await budget.inputValue(), "1");
      await button("Compact & test").tap();
      assert.match(await retained.innerText(), /4 \/ 5/);
      assert.ok((await note.innerText()).includes(correction));
      assert.ok(await recover.isDisabled());
      if (!i) assert.equal(await count.innerText(), "16,655");
      await button("Undo recovery").tap();
      assert.match(await retained.innerText(), /3 \/ 5/);
      assert.equal(await auto.innerText(), "80% auto");
      await button("Compact & test").tap();
      const before = await count.innerText();
      await budget.selectOption("2");
      assert.equal(await count.innerText(), before);
      await recover.focus();
      await page.keyboard.press("Enter");
      assert.match(await retained.innerText(), /5 \/ 5/);
      assert.equal(await auto.innerText(), "80% auto");
      if (!i) assert.equal(await count.innerText(), "16,659");
      await budget.selectOption("0");
      assert.match(await note.innerText(), /over target/);
      assert.equal(await auto.innerText(), "60% auto");
      assert.match(await retained.innerText(), /5 \/ 5/);
      await button("Undo recovery").tap();
      assert.equal(await count.innerText(), before);
      assert.ok(await recover.isDisabled());
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= window.innerWidth,
        ),
      );
    }
    await button("Reset").tap();
    await button("Cut").tap();
    await button("Compact & test").tap();
    await budget.selectOption("3");
    assert.ok(await recover.isDisabled());
    assert.match(await retained.innerText(), /4 \/ 5/);
  },
);

mobile(
  "Context Surgeon chooses a matching source line and suggests a target without changing the draft",
  async ({ go, page, button }) => {
    await go("#context");
    const fit = page.getByLabel("Recovery target");
    const count = page.locator(".cs-number strong").first();
    const retained = page.locator(".cs-rule [role=status]");
    for (const [i, line] of [
      "checkout.retry failed",
      "120 gsm",
      "38 interviews",
    ].entries()) {
      await page.getByLabel("Scenario").selectOption(String(i));
      await button("Reset").tap();
      assert.ok(await button("Focus on task").isDisabled());
      await button("Compact & test").tap();
      const before = await count.innerText();
      await button("Focus on task").focus();
      await page.keyboard.press("Enter");
      assert.match(await retained.innerText(), /5 \/ 5/);
      assert.ok(
        (await page.locator(".cs-detail p").first().innerText()).includes(line),
      );
      assert.equal(
        await page.locator(".cs-number").last().locator("span").innerText(),
        "80% auto",
      );
      assert.ok(
        Number((await count.innerText()).replace(",", "")) <
          Number(before.replace(",", "")),
      );
      await button("Undo").tap();
      assert.equal(await count.innerText(), before);
      await button("Use Roomy").tap();
      assert.equal(await fit.inputValue(), "2");
      assert.equal(await count.innerText(), before);
      await button("Recover to target").tap();
      assert.match(await retained.innerText(), /5 \/ 5/);
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
    }
    await button("Reset").tap();
    await button("Pin").tap();
    await button("Compact & test").tap();
    assert.ok(await button("Focus on task").isDisabled());
  },
);

mobile(
  "Context Surgeon rejects answer swaps before recovering the closing passage",
  async ({ go, page, button }) => {
    await go("#context");
    const follow = page.locator(".cs-follow");
    const tokens = async () =>
      Number(
        (await page.locator(".cs-number strong").first().innerText()).replace(
          ",",
          "",
        ),
      );
    const score = () => page.locator(".cs-rule [role=status]").innerText();
    const status = () => follow.locator("[role=status]").textContent();
    await follow.locator("summary").tap();
    assert.ok(await follow.locator("[role=status]").isVisible());
    for (const [i, line] of [
      "changed the order schema",
      "freight lift after 10 am",
      "South Pier remains in scope",
    ].entries()) {
      await page.getByLabel("Scenario").selectOption(String(i));
      await button("Reset").tap();
      assert.equal(await status(), "Supported");
      await button("Compact & test").tap();
      await button("Focus on task").tap();
      assert.match(await score(), /5 \/ 5/);
      assert.equal(await status(), "Missing context");
      assert.match(await follow.innerText(), /Answer retention · 1 \/ 2/);
      assert.match(await follow.innerText(), /Inconclusive/);
      const before = await tokens();
      assert.ok((await follow.innerText()).includes(line));
      await button("Test short repair").tap();
      const rollback = await follow.getByRole("alert").innerText();
      assert.match(rollback, /Rolled back/);
      assert.ok(rollback.includes(["build 121", "Studio 4", "North Pier"][i]));
      assert.equal(await tokens(), before);
      assert.match(await score(), /5 \/ 5/);
      assert.equal(await status(), "Missing context");
      assert.match(await follow.innerText(), /Answer retention · 1 \/ 2/);
      await button("Make room · Full window").tap();
      assert.equal(await tokens(), before);
      await button("Recover & retest").focus();
      await page.keyboard.press("Enter");
      assert.equal(await status(), "Supported");
      assert.match(await score(), /5 \/ 5/);
      assert.ok((await tokens()) > before);
      assert.match(await follow.innerText(), /Answer retention · 2 \/ 2/);
      assert.match(await follow.innerText(), /Retest passed/);
      const repaired = await tokens();
      const panel = page.locator(".cs-validation");
      const reference = ["§4", "south entrance", "equipment failure"][i];
      assert.ok(!(await panel.innerText()).includes(reference));
      await button("Validate fresh question").tap();
      assert.equal(await tokens(), repaired);
      assert.match(await panel.innerText(), /0 \/ 1 retained/i);
      assert.ok((await panel.innerText()).includes(reference));
      assert.match(await score(), /5 \/ 5/);
      assert.match(await follow.innerText(), /Answer retention · 2 \/ 2/);
      await button("Full").focus();
      await page.keyboard.press("Enter");
      assert.match(await panel.innerText(), /1 \/ 1 retained/i);
      assert.ok((await tokens()) > repaired);
      assert.equal(
        (await panel.locator(".cs-answers strong").allTextContents()).join("|"),
        [reference, "Missing", reference].join("|"),
      );
      await button("Undo").tap();
      assert.equal(await tokens(), repaired);
      assert.match(await panel.innerText(), /0 \/ 1 retained/i);
      await button("Brief").tap();
      assert.equal(await panel.count(), 0);
      await button("Recover & retest").tap();
      assert.ok(
        (await page.locator(".cs-detail p").first().innerText()).includes(line),
      );
      await button("Undo").tap();
      assert.equal(await tokens(), before);
      assert.equal(await status(), "Missing context");
      assert.doesNotMatch(
        await follow.innerText(),
        /Retest passed|Rolled back/,
      );
      assert.equal(await button("Test short repair").count(), 1);
      await button("Cut").tap();
      assert.match(await follow.innerText(), /Answer retention · 0 \/ 2/);
      assert.equal(await button("Recover & retest").count(), 0);
      await button("Pin").tap();
      assert.equal(await status(), "Supported");
      assert.equal(await button("Recover & retest").count(), 0);
    }
  },
);
