import { chromium } from "playwright";
import { AxeBuilder } from "@axe-core/playwright";
import assert from "node:assert/strict";
import sharp from "sharp";
import fs from "node:fs";
fs.mkdirSync(".local", { recursive: true });
const browser = await chromium.launch({ channel: "msedge" });
try {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
  });
  const p = await context.newPage();
  const base = (process.env.TEST_URL || "http://localhost:3000").replace(
    /\/$/,
    "",
  );
  const prefix = new URL(base).pathname.replace(/\/$/, "");
  const errors = [];
  p.on("response", (response) => {
    if (response.status() >= 400)
      errors.push([response.status(), response.url()]);
  });
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text().slice(-1200));
  });
  p.setDefaultTimeout(12000);
  async function shot(name, w = 560) {
    await p.waitForTimeout(800);
    await sharp(await p.screenshot())
      .resize(w)
      .jpeg()
      .toFile(".local/" + name + ".jpg");
  }
  async function audit() {
    const r = await new AxeBuilder({ page: p })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
      .analyze();
    for (const v of r.violations)
      errors.push([v.id, v.nodes.map((n) => n.target).slice(0, 4)]);
  }
  async function check() {
    assert(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      p.url() + " overflow " + p.viewportSize().width,
    );
    await p.evaluate(async () =>
      Promise.all(
        [...document.images].map((i) => {
          return fetch(i.src)
            .then((r) => r.blob())
            .then(async (b) => {
              const url = URL.createObjectURL(b);
              const copy = new Image();
              try {
                copy.src = url;
                await copy.decode();
              } catch {
                throw new Error("Image failed to decode: " + i.src);
              } finally {
                URL.revokeObjectURL(url);
              }
            });
        }),
      ),
    );
  }
  await p.goto(base + "/", { waitUntil: "networkidle" });
  console.log(await p.title());
  await p.evaluate(() => document.fonts.ready);
  await p.locator(".opening").waitFor({ state: "hidden" });
  await p.waitForTimeout(1650);
  await shot("desktop", 840);
  assert.equal(
    await p.locator(".hero .portrait img").getAttribute("src"),
    prefix + "/portrait.webp",
  );
  await p.locator(".hero").screenshot({ path: ".local/banner.png" });
  await audit();
  const emailLinks = p.locator('footer a[href^="mailto:"]');
  assert.equal(await emailLinks.count(), 2);
  for (const link of await emailLinks.all())
    assert.equal(
      await link.getAttribute("href"),
      "mailto:mariebellelariba@gmail.com",
    );
  await p
    .locator("#about")
    .evaluate((el) => el.scrollIntoView({ behavior: "instant" }));
  await p.waitForTimeout(2800);
  await shot("biography", 820);
  assert.equal(await p.locator("#about p").count(), 2);
  assert.doesNotMatch(await p.locator("#about").innerText(), /safetrack/i);
  assert.equal(await p.locator('#about a[href*="/safetrack"]').count(), 0);
  assert.equal(await p.locator("#about img").count(), 1);
  assert.equal(
    await p.locator("#about img").getAttribute("src"),
    prefix + "/about.webp",
  );
  await p.click(".zoomControl");
  assert.equal(
    await p.locator(".zoomControl").getAttribute("aria-pressed"),
    "true",
  );
  await p.click(".zoomControl");
  await p
    .locator(".learning")
    .evaluate((el) => el.scrollIntoView({ behavior: "instant" }));
  await p.waitForTimeout(1200);
  await shot("milestones", 760);
  const cards = p.locator(".award button");
  assert.equal(await cards.count(), 7);
  assert.equal(
    await p.locator(".award p").first().innerText(),
    "First through third year",
  );
  const term = "First semester, AY 2024–2025";
  assert.equal(
    await cards.first().locator(".certificateTerm").innerText(),
    term,
  );
  const viewer = p.locator(".certificateViewer");
  await cards.first().click();
  await viewer.waitFor();
  assert.equal(await viewer.locator("h4").innerText(), "Dean’s List · " + term);
  const certificates = new Set();
  for (let n = 0; n < 7; n++) {
    const photo = viewer.locator("img");
    await photo.evaluate((img) => img.decode());
    const url = await photo.getAttribute("src");
    assert.equal(url, await viewer.locator("a").getAttribute("href"));
    assert.equal(
      url,
      (await cards.nth(n).locator("img").getAttribute("src")).replace(
        "-preview",
        "",
      ),
    );
    certificates.add(url);
    await p.keyboard.press("ArrowRight");
  }
  assert.equal(certificates.size, 7);
  await audit();
  await p.keyboard.press("Escape");
  assert(await cards.first().evaluate((el) => el === document.activeElement));
  const [resume] = await Promise.all([
    p.waitForEvent("download"),
    p.locator("#contact a[download]").click(),
  ]);
  assert.equal(resume.suggestedFilename(), "Marie-Belle-Lariba-Resume.pdf");
  assert.deepEqual(
    fs.readFileSync(await resume.path()),
    fs.readFileSync("public/resume.pdf"),
  );
  for (const [s, file] of [
    [".honorGrid", "honors"],
    ["blockquote", "motto"],
    [".mosaic", "interfaces"],
  ]) {
    await p
      .locator(s)
      .evaluate((el) =>
        el.scrollIntoView({ behavior: "instant", block: "center" }),
      );
    await p.waitForTimeout(900);
    await shot(file, 800);
  }
  await p.click(".strip button");
  assert.equal(
    await p
      .locator(".strip>div")
      .evaluate((e) => getComputedStyle(e).animationPlayState),
    "paused",
  );
  for (const selector of [".personal", ".mosaic"]) {
    await p.locator(selector + " .frame").click();
    await p.keyboard.press("ArrowRight");
    await p.keyboard.press("Escape");
    assert(
      await p
        .locator(selector + " .frame")
        .evaluate((e) => document.activeElement === e),
    );
  }
  await p.click(".layoutToggle");
  await p.waitForTimeout(1500);
  const folio = p.locator(".folio");
  assert(
    await folio.evaluate((el) => {
      const bounds = el.getBoundingClientRect();
      return bounds.top > 0 && bounds.bottom < innerHeight;
    }),
  );
  const firstPage = p.locator(".book small").first();
  const label = await firstPage.textContent();
  await p.click('[aria-label="Next spread"]');
  assert.notEqual(await firstPage.textContent(), label);
  await p.click('[aria-label="Previous spread"]');
  assert.equal(await firstPage.textContent(), label);
  await p.waitForTimeout(900);
  await shot("spread", 720);
  await p.click(".book button:last-child");
  await p.waitForTimeout(700);
  assert.equal(await p.locator("dialog[open]").count(), 1);
  await p.keyboard.press("Escape");
  await p.waitForTimeout(700);
  await p.click(".layoutToggle");
  await p.emulateMedia({ reducedMotion: "reduce" });
  assert.equal(await p.locator(".reactButton").isVisible(), false);
  for (let [width, height] of [
    [1920, 1080],
    [1536, 864],
    [1440, 900],
    [1366, 768],
    [1280, 720],
    [1024, 768],
    [820, 1180],
    [768, 1024],
    [430, 932],
    [375, 812],
    [360, 800],
    [320, 680],
    [844, 390],
    [390, 844],
  ]) {
    await p.setViewportSize({ width, height });
    await p.evaluate(() => window.scrollTo(0, 0));
    await check();
    if ([320, 768, 390].includes(width))
      await shot("hero" + width, Math.min(width, 420));
  }
  await p.click(".menu");
  await shot("menu", 290);
  await p.keyboard.press("Escape");
  await audit();
  await p.click(".menu");
  await p.click('dialog a[href$="/#work"]');
  await shot("mobile", 290);
  await p.click('[aria-label="Next project"]');
  await p.waitForTimeout(300);
  await p.click(".queuefree .jacket");
  await p.waitForURL(/\/queuefree\/?$/);
  await check();
  await p.goBack();
  await p.locator("#work").waitFor();
  await p.waitForLoadState("networkidle");
  await p.setViewportSize({ width: 1440, height: 900 });
  for (const id of ["about", "work", "skills", "contact"]) {
    await p.click('header>nav a[href$="/#' + id + '"]');
    await p.waitForFunction(
      (id) =>
        Math.abs(document.getElementById(id).getBoundingClientRect().top - 69) <
          6 || id === "contact",
      id,
    );
    await shot(id);
  }
  await p.click('footer a[href="#top"]');
  await p.click("summary >> nth=0");
  assert(
    await p
      .locator("details")
      .first()
      .evaluate((e) => e.open),
  );
  await p.locator("#skills+section").evaluate((e) => e.scrollIntoView());
  await shot("learning");
  for (const slug of ["safetrack", "queuefree", "hotel", "design"]) {
    await p.locator("." + slug + " >button").click();
    await p.locator("." + slug + " .jacket").click();
    await p.waitForURL(
      (url) => url.pathname.replace(/\/$/, "") === prefix + "/" + slug,
    );
    await p.waitForLoadState("networkidle");
    await check();
    await shot(slug);
    await audit();
    if (await p.locator(".frame").count()) {
      await p.locator(".thumbs button").last().click();
      await p.click(".frame");
      await p.keyboard.press("ArrowRight");
      await p.click('dialog[open] [aria-label="Next image"]');
      await p.keyboard.press("Escape");
      assert.equal(await p.locator("dialog[open]").count(), 0);
    }
    await p.setViewportSize({ width: 320, height: 700 });
    await check();
    await p.setViewportSize({ width: 1440, height: 900 });
    await p.goto(base + "/#work", { waitUntil: "networkidle" });
  }
  assert.deepEqual(errors, []);
  console.log("Browser checks passed");
} finally {
  await browser.close();
}
