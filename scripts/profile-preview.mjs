// Record the portfolio's own animations for the GitHub profile. Run with the
// production server running. Pass scene names to refresh just those previews.
import { chromium } from "playwright";
import sharp from "sharp";
import { projects } from "../app/content.ts";

const base = new URL(process.env.TEST_URL || "http://localhost:3000/");
const dest = "../maxinebelle/previews/";
const requested = process.argv.slice(2);
const browser = await chromium.launch({
  channel: process.env.BROWSER_CHANNEL || "msedge",
});

try {
  const page = await browser.newPage({
    viewport: { width: 1280, height: 1280 },
    reducedMotion: "no-preference",
  });
  await page.goto(new URL("#top", base).href, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);

  // Adjust the framing only in the recording tab. Each linked preview has one destination.
  await page.addStyleTag({
    content: `
   header, .reactionHint, .leaf > a, .shutterNote, .printTools, .zoomControl, .layoutToggle,
   .galleryIndex > :not(.thumbs, .journal) {visibility:hidden!important}
   .formal *, .letterFold, .letterNote {animation-fill-mode:both!important}
   #about, #work, #designs, #notes {padding-block:58px!important; border:0!important}
   #about p {text-align:left; font-size:26px; line-height:1.45}
   #about h2, #work h2 {margin-bottom:38px}
   #notes, #designs {box-sizing:border-box; height:952px}
   #notes h2, #designs h2 {font-size:100px;line-height:1.1;margin-bottom:54px}
   .farewell p {font-size:20px;line-height:1.42}
   @media(max-width:640px) {
     #about {padding-block:30px!important;row-gap:30px}
     #about h2 {font-size:58px;line-height:1;margin-block:12px 22px}
     #about p, .farewell p {font-size:19px}
     .farewell .letter {top:20px}
     .farewell h2 {font-size:52px}
   }
 `,
  });
  await page.locator("#about").evaluate((el) => {
    el.querySelector("p").textContent =
      "I’m a fourth-year IT student in Cebu. I build and test software, from digital queues to smartwatch alerts.";
    el.querySelector("p:last-child").remove();
  });
  await page
    .locator(".farewell p")
    .evaluate(
      (p) =>
        (p.textContent =
          "I’m looking for an IT internship where I can help build and test software."),
    );
  const selected = (name) => !requested.length || requested.includes(name);

  // Seek the real CSS timeline for each state so encoding speed never affects motion.
  async function record(name, selector, width, animate) {
    if (!selected(name)) return;
    const root = page.locator(selector);
    await root.evaluate((el) =>
      el.scrollIntoView({ block: "center", behavior: "instant" }),
    );
    await root.locator("img").evaluateAll((imgs) =>
      Promise.all(
        imgs.map((img) => {
          img.loading = "eager";
          return img.decode();
        }),
      ),
    );
    await page.waitForTimeout(name === "journal" ? 4200 : 2800);
    const box = await root.boundingBox();
    const clip = {
      x: 0,
      y: Math.ceil(box.y),
      width: page.viewportSize().width,
      height: Math.floor(box.height) - 1,
    };
    if (selector === "#contact") {
      const line = await page.locator("footer .line").boundingBox();
      clip.height = Math.floor(line.y - clip.y) - 2;
    }
    const frames = [],
      delay = [];
    let raw;
    async function frame(ms) {
      const shot = await page.screenshot({ clip });
      const { data, info } = await sharp(shot)
        .removeAlpha()
        .resize(width)
        .raw()
        .toBuffer({ resolveWithObject: true });
      raw = { width, height: info.height, channels: info.channels };
      frames.push(data);
      delay.push(ms);
    }
    async function freeze(scope, action) {
      const count = await root.evaluate(
        async (el, { scope, action }) => {
          const layer = el.querySelector(scope);
          if (action) el.querySelector(action).click();
          await new Promise((resolve) => requestAnimationFrame(resolve));
          window.timeline = layer
            .getAnimations({ subtree: true })
            .filter((a) => !action || a.playState !== "finished");
          for (const a of window.timeline) {
            a.pause();
            a.currentTime = 0;
          }
          return window.timeline.length;
        },
        { scope, action },
      );
      if (!count) throw Error("No motion in " + name + " " + (action || scope));
    }
    async function seek(time, ms) {
      await page.evaluate((time) => {
        for (const a of window.timeline) a.currentTime = time;
      }, time);
      await frame(ms);
    }
    async function step(scope, action, duration, hold) {
      await freeze(scope, action);
      const n = Math.ceil(duration / 75);
      for (let i = 1; i <= n; i++)
        await seek(
          (i * duration) / n,
          i === n ? hold : Math.round(duration / n),
        );
      await page.evaluate(() => {
        for (const a of window.timeline) {
          if (Number.isFinite(a.effect.getComputedTiming().endTime)) a.finish();
          else a.play();
        }
      });
      await page.waitForTimeout(160);
    }
    await frame(1750);
    await animate({ freeze, seek, step });
    const path = dest + name;
    await sharp(frames[0], { raw })
      .webp({ quality: 91 })
      .toFile(path + "-still.webp");
    const stacked = {
      ...raw,
      pageHeight: raw.height,
      height: raw.height * frames.length,
    };
    const result = await sharp(Buffer.concat(frames), { raw: stacked })
      .webp({ quality: 83, loop: 0, delay })
      .toFile(path + ".webp");
    const { pages } = await sharp(path + ".webp").metadata();
    if (!(pages > 8)) throw Error(name + " animation did not render");
    console.log(
      name,
      raw.width,
      raw.height,
      pages,
      "frames",
      result.size,
      "bytes",
    );
  }
  // Start on a complete still, gently close the shutters or envelope, then replay.
  const reveal =
    (scope, duration, hold) =>
    async ({ freeze, seek }) => {
      await freeze(scope);
      for (let i = 10; i >= 0; i--)
        await seek((duration * i) / 11, i ? 65 : 440);
      const n = Math.ceil(duration / 62);
      for (let i = 1; i <= n; i++)
        await seek((i * duration) / n, i === n ? hold : 62);
    };
  await record("about", "#about", 1024, reveal(".formal", 2600, 3800));
  await record("work", "#work", 1024, async ({ step }) => {
    for (const { slug } of [...projects.slice(1), projects[0]]) {
      await step(
        ".library",
        "." + slug + ">button",
        1270,
        slug === projects[0].slug ? 750 : 2250,
      );
    }
  });
  await record("roomar", "#designs", 720, async ({ step }) => {
    for (const i of [2, 4, 5, 1])
      await step(".mosaic", ".thumbs button:nth-child(" + i + ")", 750, 1650);
  });
  await record("journal", "#notes", 720, async ({ step }) => {
    await step(".personal", ".instant", 2100, 1750);
    await step(".personal", ".fanSwitch", 880, 1800);
    await step(".personal", ".fanSwitch", 880, 1300);
  });
  await record("contact", "#contact", 1100, reveal(".letter", 1680, 2700));
  await page.setViewportSize({ width: 480, height: 1100 });
  await record("about-mobile", "#about", 480, reveal(".formal", 2600, 3800));
  await record(
    "contact-mobile",
    "#contact",
    480,
    reveal(".letter", 1680, 2700),
  );
} finally {
  await browser.close();
}
