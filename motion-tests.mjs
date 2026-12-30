import { chromium, firefox } from "playwright";
import assert from "node:assert/strict";
for (const engine of process.argv.includes("--firefox")
  ? [firefox]
  : [chromium]) {
  const b = await engine.launch(
    engine === chromium ? { channel: "msedge" } : {},
  );
  try {
    const p = await b.newPage({
      reducedMotion: "no-preference",
      viewport: { width: 1280, height: 800 },
    });
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text().slice(-250));
    });
    const wait = (n) => p.waitForTimeout(n);
    const go = async (s) => {
      await p
        .locator(s)
        .first()
        .evaluate((e) =>
          e.scrollIntoView({ behavior: "instant", block: "center" }),
        );
      await wait(150);
    };
    const style = (s, k) =>
      p
        .locator(s)
        .first()
        .evaluate((e, k) => getComputedStyle(e)[k], k);
    const checkMotion = (s) =>
      p.waitForFunction(
        (selector) =>
          document
            .querySelector(selector)
            ?.getAnimations()
            .some((animation) => animation.playState === "running"),
        s,
        { timeout: 3500 },
      );
    await p.goto(process.env.TEST_URL || "http://localhost:3000", {
      waitUntil: "networkidle",
    });
    console.log(
      engine.name(),
      await p.evaluate(() => [
        typeof IntersectionObserver,
        CSS.supports("animation-timeline:view()"),
        matchMedia("(prefers-reduced-motion:reduce)").matches,
      ]),
    );
    assert.equal(await style(".hero b", "animationName"), "letter");
    assert.equal(await style(".portrait", "animationName"), "portrait-in");
    await p.locator(".opening").waitFor({ state: "hidden", timeout: 15000 });
    const x = await style(".strip>div", "transform");
    await wait(300);
    assert.notEqual(x, await style(".strip>div", "transform"));
    await go(".strip");
    await p.waitForFunction(
      () => document.querySelector(".portrait img").style.translate !== "",
      undefined,
      { timeout: 5000 },
    );
    assert.notEqual(await style(".portrait img", "translate"), "none");
    await go(".formal");
    await checkMotion(".sash");
    const face = p.locator(".reactButton");
    const expression = p.locator(".expression");
    await face.focus();
    await face.press("ArrowRight");
    assert.equal(await expression.getAttribute("data-pose"), "2");
    await face.press("Enter");
    assert.equal(await expression.getAttribute("data-pose"), "7");
    await wait(950);
    assert.equal(await expression.getAttribute("data-pose"), "4");
    await face.press("Enter");
    assert.equal(await expression.getAttribute("data-pose"), "6");
    await wait(950);
    assert.equal(await expression.getAttribute("data-pose"), "4");
    await go(".personal");
    await checkMotion(".personal .frame .slide");
    await p.locator(".dealSwitch").click();
    await checkMotion(".personal .frame .slide");
    const front = p.locator('.personal .frame [data-rank="0"] img');
    const firstPrint = await front.getAttribute("alt");
    await p.locator(".instant").click();
    await checkMotion('.personal .frame [data-rank="0"]');
    assert.notEqual(await front.getAttribute("alt"), firstPrint);
    await p.locator(".personal.landed").waitFor({ timeout: 5000 });
    await p.locator(".fanSwitch").click();
    assert.equal(await p.locator(".personal").getAttribute("data-fan"), "true");
    await p.locator(".fanSwitch").click();
    await p.click(".personal .controls button:last-child");
    await checkMotion(".personal .frame .slide");
    await wait(800);
    await p.click(".personal .frame");
    await checkMotion("dialog[open] .viewport");
    await wait(650);
    await p.keyboard.press("Escape");
    await wait(650);
    await go(".stack");
    await wait(1100);
    await p.hover(".queuefree>button");
    await wait(390);
    await checkMotion(".queuefree");
    await wait(800);
    assert.equal(
      await p.locator(".queuefree").getAttribute("data-active"),
      "true",
    );
    await go("blockquote");
    await checkMotion("blockquote");
    await go("footer");
    await checkMotion(".end");
    await p.emulateMedia({ reducedMotion: "reduce" });
    await p.waitForFunction(
      () => document.querySelector(".portrait img").style.translate === "",
      undefined,
      { timeout: 3000 },
    );
    assert.equal(await style(".strip>div", "animationName"), "none");
    assert.equal(await style(".portrait img", "translate"), "none");
    assert.equal(await style(".slide", "transitionDuration"), "0s");
    assert.equal(await face.isVisible(), false);
    assert.equal(await p.locator(".dealSwitch").isVisible(), false);
    assert.equal(await style(".sash", "animationName"), "none");
    await p.emulateMedia({ reducedMotion: "no-preference" });
    await p.setViewportSize({ width: 390, height: 844 });
    await go(".stack");
    await wait(1100);
    await p.click(".mobile button:last-child");
    await wait(800);
    assert(await p.locator(".stack").evaluate((e) => e.scrollLeft > 0));
    await p.click(".queuefree a");
    await p.waitForURL(/\/queuefree\/?$/);
    await wait(1200);
    await go(".phone");
    await p.click(".phone .frame");
    await p.keyboard.press("ArrowRight");
    await p.keyboard.press("ArrowLeft");
    await p.keyboard.press("Escape");
    await wait(800);
    assert.equal(await p.locator("dialog[open]").count(), 0);
    assert.deepEqual(errors, []);
    console.log("Motion checks passed");
  } finally {
    await b.close();
  }
}
