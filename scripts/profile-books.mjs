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
  await page.evaluate(() => document.fonts.ready);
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
