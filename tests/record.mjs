// QA recorder: node tests/record.mjs <scenario> [base] [outDir]
// Records a phone-sized browser video of a scenario, then extracts frames at fixed intervals with ffmpeg
// so animation timing and choreography can be reviewed frame by frame (contact sheet via tests/sheet.mjs).
import { chromium } from "@playwright/test";
import fs from "node:fs/promises";
import { execFileSync } from "node:child_process";
import ffmpeg from "ffmpeg-static";

const [scenario, BASE = "http://localhost:3000", OUT = ".lh/rec"] = process.argv.slice(2);
const fps = +(process.env.FPS ?? 2);
const W = 390, H = 844;
await fs.rm(`${OUT}/${scenario}`, { recursive: true, force: true });
await fs.mkdir(`${OUT}/${scenario}`, { recursive: true });

const browser = await chromium.launch();
const ctx = await browser.newContext({
  viewport: { width: W, height: H }, deviceScaleFactor: 1, isMobile: true, hasTouch: true,
  recordVideo: { dir: `${OUT}/${scenario}`, size: { width: W, height: H } },
  geolocation: { latitude: 15.83, longitude: 78.05 }, permissions: ["geolocation"],
});
const page = await ctx.newPage();
const errs = [];
page.on("pageerror", (e) => errs.push(e.message));
page.on("console", (m) => m.type() === "error" && errs.push(m.text()));
const wait = (ms) => page.waitForTimeout(ms);
const scrollTo = (y) => page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), y);
const smoothScroll = async (to, ms) => {
  const from = await page.evaluate(() => scrollY);
  const steps = Math.round(ms / 33);
  for (let i = 1; i <= steps; i++) {
    await page.evaluate((y) => window.scrollTo(0, y), from + ((to - from) * i) / steps);
    await wait(33);
  }
};
const top = (sel) => page.evaluate((sel) => document.querySelector(sel).getBoundingClientRect().top + scrollY, sel);
const height = (sel) => page.evaluate((sel) => document.querySelector(sel).offsetHeight, sel);

const scenarios = {
  async splash() {
    await page.goto(BASE + "/", { waitUntil: "commit" });
    await wait(7000);
  },
  async splashReturn() {
    await page.goto(BASE + "/", { waitUntil: "load" });
    await wait(6000);
    await page.reload({ waitUntil: "commit" });
    await wait(4000);
  },
  async hero() {
    await page.goto(BASE + "/", { waitUntil: "load" });
    await wait(7500);
    await smoothScroll(H, 1500);
    await wait(800);
  },
  async map() {
    await page.goto(BASE + "/", { waitUntil: "load" });
    await page.evaluate(() => document.getElementById("splash")?.classList.add("skip-now"));
    const y = await top("#stores");
    await scrollTo(y - H);
    await wait(800);
    await smoothScroll(y + (await height("#stores")) - H, 5000);
    await wait(600);
    await page.getByRole("button", { name: /Kurnool: Shobha Sarees/ }).click();
    await wait(1500);
  },
  async loom() {
    await page.goto(BASE + "/", { waitUntil: "load" });
    await page.evaluate(() => document.getElementById("splash")?.classList.add("skip-now"));
    const y = await top("#loom");
    await scrollTo(y - H / 2);
    await wait(900);
    await smoothScroll(y + (await height("#loom")) - H, 5000);
    await wait(500);
  },
  async scroll() {
    await page.goto(BASE + "/", { waitUntil: "load" });
    await page.evaluate(() => document.getElementById("splash")?.classList.add("skip-now"));
    await wait(600);
    const total = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
    await smoothScroll(total, 30000);
    await wait(800);
  },
};

await scenarios[scenario]();
await ctx.close();
await browser.close();
const files = (await fs.readdir(`${OUT}/${scenario}`)).filter((f) => f.endsWith(".webm"));
const video = `${OUT}/${scenario}/${files[0]}`;
execFileSync(ffmpeg, ["-y", "-loglevel", "error", "-i", video, "-vf", `fps=${fps}`, `${OUT}/${scenario}/f-%03d.png`]);
console.log(JSON.stringify({ scenario, video, frames: (await fs.readdir(`${OUT}/${scenario}`)).filter((f) => f.startsWith("f-")).length, errs }));
