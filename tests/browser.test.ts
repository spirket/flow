import test, { before, after } from "node:test";
import assert from "node:assert/strict";
import { chromium, type Browser } from "@playwright/test";
import { serve } from "../site/serve.ts";
const server = serve();
let browser: Browser;
const base = "http://127.0.0.1:4178/";
/** The pictures of the README. */
const shots = Boolean(process.env.SHOTS);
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
    await p.selectOption("#framework", framework);
    await p.waitForFunction(
      (f) => document.querySelector("#source")?.textContent?.includes(f),
      framework === "JavaScript"
        ? "createFlow"
        : "flow/" + framework.toLowerCase(),
      { timeout: 5000 },
    );
    await p.waitForSelector(".sf-card", { timeout: 5000 });
    assert.equal(await p.locator(".sf-card").count(), 4);
    if (shots && framework === "React")
      await p.locator("#canvas").screenshot({ path: "site/flow.png" });
    const matrix = () =>
      p.locator(".sf-board>g").evaluate((g) => g.getAttribute("style"));
    const start = await matrix();
    await p.getByLabel("Zoom in").click();
    assert.notEqual(await matrix(), start);
    await p.getByLabel("Fit diagram").click();
    await p.getByLabel("Find node").fill("Ship");
    assert.equal(
      await p.locator(".sf-active .sf-title").textContent(),
      "Ship the change",
    );
    await p.selectOption("#mode", "Story");
    await p.getByLabel("Next step").click({ timeout: 4000 });
    assert.equal(await p.locator("output").textContent(), "2 / 5");
    assert.equal(await p.locator(".sf-path").count(), 1);
    await p.getByLabel("Previous step").click();
    assert.equal(await p.locator("output").textContent(), "1 / 5");
    await p.selectOption("#mode", "OrgChart");
    await p.selectOption("#theme", "dark");
    await p.selectOption("#dir", "rtl");
    await p.waitForSelector(".sf.dark[dir=rtl] .sf-person", { timeout: 4000 });
    if (shots && framework === "React")
      await p.locator("#canvas").screenshot({ path: "site/team.png" });
    const manager = p.locator(".sf-card").first();
    await manager.press("Enter");
    assert.equal(await p.locator(".sf-card").count(), 1);
    await manager.click();
    assert.equal(await p.locator(".sf-card").count(), 5);
    await p.selectOption("#direction", "horizontal");
    await p.uncheck("#mini");
    await p.waitForSelector(".sf-mini", { state: "detached", timeout: 3000 });
    await p.locator("summary").click();
    await p.fill("#input", "{");
    await p.click("#apply");
    assert.ok(await p.textContent("#err"));
    await p.click("#reset");
    assert.deepEqual(errors, []);
    await p.close();
  });
}
test("mobile layout, touch and docs", async () => {
  const p = await browser.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
  });
  await p.goto(base);
  await p.locator(".sf-card").first().tap({ timeout: 5000 });
  assert.equal(await p.locator(".sf-active").count(), 1);
  assert.equal(
    await p.evaluate(() => document.documentElement.scrollWidth),
    390,
  );
  await p.goto(base + "docs/");
  assert.ok((await p.locator("h2").count()) >= 8);
  await p.close();
});
test("Persian page, labels and docs", async () => {
  const p = await browser.newPage({
    viewport: { width: 1080, height: 940 },
    deviceScaleFactor: 2,
  });
  await p.goto(base + "fa/");
  await p.waitForSelector(".sf[dir=rtl] .sf-card", { timeout: 5000 });
  if (shots)
    await p.locator("#canvas").screenshot({ path: "site/flow-fa.png" });
  const fit = p.getByLabel("نمای کامل");
  assert.equal(await fit.textContent(), "نمای کامل");
  assert.doesNotMatch(
    await p.locator(".sf-tools").innerHTML(),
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
