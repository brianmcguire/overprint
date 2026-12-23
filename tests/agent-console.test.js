import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { chromium } from "playwright";
import { preview } from "../tools/preview.js";

let server, url, browser;
before(async () => {
  ({ server, url } = await preview());
  browser = await chromium.launch({ channel: "chromium" });
});
after(async () => {
  await browser?.close();
  server?.close();
});

async function open(
  t,
  route = "?theme=night&group=conversation#components",
  width = 1280,
) {
  const page = await browser.newPage({
    viewport: { width, height: 840 },
    isMobile: width <= 430,
    hasTouch: width <= 430,
    reducedMotion: "reduce",
  });
  t.after(() => page.close());
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  t.after(() => assert.deepEqual(errors, []));
  page.setDefaultTimeout(5000);
  await page.goto(url + route);
  await page.getByRole("region", { name: "Press console" }).waitFor();
  return page;
}

test("Press console links trace, evaluation, retry, cancellation and approval", async (t) => {
  const page = await open(t, "?theme=night&group=conversation#components", 320);
  const consoleRegion = page.getByRole("region", { name: "Press console" });
  assert.equal(
    await page.evaluate(() => document.documentElement.scrollWidth),
    320,
  );

  // Linked selection from EvalMatrix updates ToolCall and NetworkGraph.
  await consoleRegion
    .getByRole("button", { name: /Imposition · Score · 100%/ })
    .click();
  await consoleRegion.getByText(/Impose quarto · Plan folio/).waitFor();

  // Select the failed step on the waterfall, test Stop without losing a draft, then Retry.
  await consoleRegion
    .locator(".op-span")
    .filter({ hasText: "Mix inks" })
    .click();
  await consoleRegion.locator('.op-tool[data-state="error"]').waitFor();

  const field = consoleRegion.getByRole("textbox", { name: "Command Quarto" });
  await consoleRegion
    .getByRole("button", { name: "Remix inks", exact: true })
    .click();
  await consoleRegion
    .getByRole("button", { name: "Send", exact: true })
    .click();
  await consoleRegion
    .getByRole("button", { name: "Stop", exact: true })
    .waitFor();
  await field.fill("Keep draft");
  await consoleRegion
    .getByRole("button", { name: "Stop", exact: true })
    .click();
  assert.equal(await field.inputValue(), "Keep draft");
  assert.match(
    await consoleRegion.getByRole("log").innerText(),
    /Stopped active press command/,
  );

  await consoleRegion.getByRole("button", { name: "Retry" }).click();
  await consoleRegion.locator('.op-tool[data-state="done"]').waitFor();
  await consoleRegion
    .getByRole("button", { name: /Spot inks · Score · 98%/ })
    .waitFor();

  // Stage Press 02 lock, approve once, then reset the run.
  await consoleRegion
    .getByRole("button", { name: "Lock plates", exact: true })
    .click();
  await consoleRegion
    .getByRole("button", { name: "Send", exact: true })
    .click();
  await consoleRegion
    .getByRole("button", { name: "Approve once", exact: true })
    .click();
  assert.match(
    await consoleRegion.getByRole("log").innerText(),
    /Press 02 locked for Folio 19/,
  );

  await consoleRegion.getByRole("button", { name: "Reset run" }).click();
  await consoleRegion.locator('.op-tool[data-state="error"]').waitFor();
  assert.equal(await consoleRegion.locator(".op-approval").count(), 0);
});

test("Press console keeps an unrun or stopped lock from reading as done or approvable", async (t) => {
  const page = await open(t);
  const consoleRegion = page.getByRole("region", { name: "Press console" });
  const tool = consoleRegion.locator(".op-tool");
  const lock = consoleRegion
    .locator(".op-node")
    .filter({ hasText: "Lock press" });
  const send = async (text) => {
    await consoleRegion
      .getByRole("button", { name: text, exact: true })
      .click();
    await consoleRegion
      .getByRole("button", { name: "Send", exact: true })
      .click();
  };
  const stop = () =>
    consoleRegion.getByRole("button", { name: "Stop", exact: true }).click();

  // The lock step waits on preflight until it has run.
  await lock.click();
  await consoleRegion.locator('.op-tool[data-state="waiting"]').waitFor();
  assert.match(await tool.innerText(), /Lock Press 02/);

  // Stopping the first lock command leaves the lock waiting, not done.
  await send("Lock plates");
  await stop();
  await consoleRegion.locator('.op-tool[data-state="waiting"]').waitFor();
  assert.equal(await consoleRegion.locator(".op-approval").count(), 0);

  // Approve a lock, then stop a second lock command before it stages.
  await consoleRegion
    .locator(".op-span")
    .filter({ hasText: "Mix inks" })
    .click();
  await consoleRegion.getByRole("button", { name: "Retry" }).click();
  await consoleRegion.locator('.op-tool[data-state="done"]').waitFor();
  await send("Lock plates");
  await consoleRegion
    .getByRole("button", { name: "Approve once", exact: true })
    .click();
  await send("Lock plates");
  assert.equal(await consoleRegion.locator(".op-approval").count(), 0);
  await stop();
  assert.equal(await consoleRegion.locator(".op-approval").count(), 0);
  assert.match(await lock.innerText(), /ready/);
  assert.equal(
    (await consoleRegion.getByRole("log").innerText()).match(/Approved\./g)
      ?.length,
    1,
  );
});

test("Conversation component cards expose Solid, React, Vue and Svelte agent sources", async (t) => {
  const page = await open(t, "?group=conversation#components", 1280);
  const card = page.locator('[data-name="ChatTranscript"] .kit-code');
  await card.locator("summary").click();
  for (const host of ["React", "Vue", "Svelte", "Solid"]) {
    await card.getByRole("button", { name: host, exact: true }).click();
    assert.match(
      await card.locator("code").textContent(),
      new RegExp("overprint/" + host.toLowerCase()),
    );
  }
});
