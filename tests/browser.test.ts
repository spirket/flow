import test, { before, after } from "node:test";
import assert from "node:assert/strict";
import { chromium, type Browser, type Page } from "@playwright/test";
import { serve } from "../site/serve.ts";
const server = serve();
let browser: Browser;
const base = "http://127.0.0.1:4178/";
/** The pictures of the README. */
const shots = Boolean(process.env.SHOTS);
/** The options are radio buttons, and a person selects the text of one. */
const pick = (p: Page, name: string, value: string) =>
  p.locator(`[name="${name}"][value="${value}"] + span`).click();
before(async () => {
  server.listen(4178);
  browser = await chromium.launch();
});
after(async () => {
  server.close();
  await browser?.close();
});
for (const framework of ["React", "Vue", "JavaScript"]) {
  test(framework + " viewer and story", async () => {
    const p = await browser.newPage({
      viewport: { width: 1080, height: 940 },
      deviceScaleFactor: 2,
      reducedMotion: "reduce",
    });
    const errors: string[] = [];
    p.on("pageerror", (err) => errors.push(err.message));
    await p.goto(base);
    await pick(p, "panel", framework);
    await p.waitForFunction(
      (f) => document.querySelector("#source")?.textContent?.includes(f),
      framework === "JavaScript"
        ? "createFlow"
        : "flow/" + framework.toLowerCase(),
      { timeout: 5000 },
    );
    const view = p.locator("#canvas");
    await p.waitForSelector("#canvas .sf-card", { timeout: 5000 });
    assert.equal(await view.locator(".sf-card").count(), 4);
    if (shots && framework === "React")
      await p.locator(".view").screenshot({ path: "site/flow.png" });
    const matrix = () =>
      view.locator(".sf-board>g").evaluate((g) => g.getAttribute("style"));
    const start = await matrix();
    await view.getByLabel("Zoom in").click();
    assert.notEqual(await matrix(), start);
    await view.getByLabel("Fit diagram").click();
    await view.getByLabel("Find node").fill("Ship");
    assert.equal(
      await view.locator(".sf-active .sf-title").textContent(),
      "Ship the change",
    );
    await pick(p, "mode", "Story");
    await view.getByLabel("Next step").click({ timeout: 4000 });
    assert.equal(await view.locator("output").textContent(), "2 / 5");
    assert.equal(await view.locator(".sf-path").count(), 1);
    await view.getByLabel("Previous step").click();
    assert.equal(await view.locator("output").textContent(), "1 / 5");
    await pick(p, "mode", "OrgChart");
    await pick(p, "theme", "dark");
    await pick(p, "dir", "rtl");
    await p.waitForSelector("#canvas .sf.dark[dir=rtl] .sf-person", {
      timeout: 4000,
    });
    if (shots && framework === "React")
      await p.locator(".view").screenshot({ path: "site/team.png" });
    const manager = view.locator(".sf-card").first();
    await manager.press("Enter");
    assert.equal(await view.locator(".sf-card").count(), 1);
    await manager.click();
    assert.equal(await view.locator(".sf-card").count(), 5);
    await pick(p, "direction", "horizontal");
    await p.uncheck("#mini");
    await p.waitForSelector("#canvas .sf-mini", {
      state: "detached",
      timeout: 3000,
    });
    await pick(p, "panel", "Data");
    await p.fill("#input", "{");
    await p.waitForFunction(() => document.querySelector("#err")?.textContent);
    await p.click("#reset");
    await p.waitForFunction(() => !document.querySelector("#err")!.textContent);
    assert.deepEqual(errors, []);
    await p.close();
  });
}
test("the first screen walks through the refund, and the page scrolls", async () => {
  const p = await browser.newPage({ viewport: { width: 1280, height: 820 } });
  await p.goto(base);
  const stage = p.locator(".stage");
  assert.equal(await stage.locator(".sf-card").count(), 6);
  await stage.hover();
  await p.mouse.wheel(0, 300);
  await p.waitForFunction(() => scrollY > 0, undefined, { timeout: 4000 });
  await p.click("#walk");
  const first = await p.textContent("#caption");
  await stage.getByLabel("Next step").click();
  assert.notEqual(await p.textContent("#caption"), first);
  for (let i = 2; i < 6; i++) await stage.getByLabel("Next step").click();
  assert.equal(await stage.locator("output").textContent(), "6 / 6");
  await p.click("#walk");
  assert.equal(await stage.locator("output").count(), 0);
  const team = p.locator("#company");
  assert.equal(await team.locator(".sf-card").count(), 10);
  await team.locator(".sf-card").nth(1).click();
  assert.equal(await team.locator(".sf-card").count(), 8);
  await p.close();
});
test("mobile layout, touch and docs", async () => {
  const p = await browser.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
  });
  await p.goto(base);
  await p.locator("#canvas .sf-card").first().tap({ timeout: 5000 });
  assert.equal(await p.locator("#canvas .sf-active").count(), 1);
  assert.equal(
    await p.evaluate(() => document.documentElement.scrollWidth),
    390,
  );
  await p.goto(base + "docs/");
  // The list of headings is closed on a phone.
  assert.equal(await p.locator(".contents").getAttribute("open"), null);
  assert.ok((await p.locator("h2").count()) >= 8);
  await p.close();
});
test("Persian page, labels and docs", async () => {
  const p = await browser.newPage({
    viewport: { width: 1080, height: 940 },
    deviceScaleFactor: 2,
  });
  await p.goto(base + "fa/");
  await p.waitForSelector("#canvas .sf[dir=rtl] .sf-card", { timeout: 5000 });
  if (shots) await p.locator(".view").screenshot({ path: "site/flow-fa.png" });
  const fit = p.locator("#canvas").getByLabel("نمای کامل");
  assert.equal(await fit.textContent(), "نمای کامل");
  assert.doesNotMatch(
    await p.locator("#canvas .sf-tools").innerHTML(),
    /[a-z]…|Zoom|Fit/,
  );
  assert.match((await p.textContent("#source"))!, /labels: \{ diagram/);
  // A short text keeps its own width.
  assert.equal(await p.locator(".sf-title[textLength]").count(), 0);
  await p.goto(base + "docs/");
  const english = await p
    .locator("h2")
    .evaluateAll((all) => all.map((h) => h.id));
  await p.goto(base + "fa/docs/");
  assert.deepEqual(
    await p.locator("h2").evaluateAll((all) => all.map((h) => h.id)),
    english,
  );
  assert.equal(await p.locator('a[href="#story-mode"]').count(), 3);
  await p.close();
});
