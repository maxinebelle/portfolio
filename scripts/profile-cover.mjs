import { chromium } from "playwright";
import sharp from "sharp";
import { projects } from "../app/content.ts";
import { mkdirSync } from "node:fs";

const browser = await chromium.launch({
  channel: process.env.BROWSER_CHANNEL || "msedge",
});
try {
  const page = await browser.newPage({
    viewport: { width: 1280, height: 1050 },
    reducedMotion: "no-preference",
  });
  await page.goto((process.env.TEST_URL || "http://localhost:3000") + "/#top", {
    waitUntil: "networkidle",
  });
  const hero = page.locator(".hero");
  await page.evaluate(() => document.fonts.ready);
  await hero.locator("img").evaluate((el) => el.decode());

  // A linked picture has a single destination on GitHub.
  await hero.evaluate((el) => {
    el.querySelector(".cta .action").textContent = "Open portfolio ↗";
    el.querySelector(".cta a:last-child").remove();
    for (const child of el.querySelectorAll("*")) {
      // Animations with backwards fill disappear from getAnimations once finished.
      child.style.animationFillMode = "both";
    }
    window.timeline = el.getAnimations({ subtree: true });
    window.seek = (ms) => {
      for (const a of window.timeline) {
        a.pause();
        a.currentTime = ms;
      }
    };
    window.seek(1900);
  });
  const clip = await hero.boundingBox();
  const frames = [],
    delay = [];
  const capture = async (ms, duration) => {
    await page.evaluate((time) => window.seek(time), ms);
    const shot = await page.screenshot({ clip });
    const { data, info } = await sharp(shot)
      .removeAlpha()
      .resize(1080)
      .raw()
      .toBuffer({ resolveWithObject: true });
    frames.push(data);
    delay.push(duration);
    return info;
  };
  const { width, height, channels } = await capture(1900, 600);
  for (let t = 260; t < 1650; t += 50) await capture(t, 60);
  await capture(1900, 6200);
  const file = "../maxinebelle/previews/cover.webp";
  const raw = {
    width,
    height: height * frames.length,
    channels,
    pageHeight: height,
  };
  await sharp(Buffer.concat(frames), { raw })
    .webp({ quality: 88, loop: 0, delay })
    .toFile(file);
  const { pages } = await sharp(file).metadata();
  if (!(pages > 12)) throw Error("Cover animation did not render");
  await sharp(file).jpeg({ quality: 94 }).toFile("../maxinebelle/banner.jpg");
  console.log(file, width, height, pages, "frames");

  // Each GitHub disclosure opens its own book, with a link to that case study.
  await page.emulateMedia({ reducedMotion: "reduce" });
  const books = "../maxinebelle/previews/books/";
  mkdirSync(books, { recursive: true });
  for (const { slug } of projects) {
    const volume = page.locator(".volume." + slug);
    await volume.locator("button").click();
    await volume.locator(".jacket img").evaluate((img) => img.decode());
    const spread = await volume
      .locator(".binding")
      .screenshot({ animations: "disabled" });
    await sharp(spread)
      .webp({ quality: 92 })
      .toFile(books + slug + ".webp");
  }
} finally {
  await browser.close();
}
