// QA: full-length screenshots of every inner page (phone width), scaled into one strip per page.
import { chromium } from "@playwright/test";
import fs from "node:fs/promises";
const [BASE = "http://localhost:3000", OUT = ".lh/pages", W = "390"] = process.argv.slice(2);
const ROUTES = ["/stores", "/stores/nandyal", "/stores/raichur", "/collections", "/collections/kanchipuram-pattu", "/collections/uppada", "/bridal", "/discover", "/visit", "/shortlist", "/care", "/about", "/offline", "/no-such-page"];
await fs.rm(OUT, { recursive: true, force: true });
await fs.mkdir(OUT, { recursive: true });
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: +W, height: 844 }, isMobile: +W < 800, hasTouch: +W < 800 });
const page = await ctx.newPage();
const errs = [];
page.on("pageerror", (e) => errs.push(page.url() + " " + e.message));
await page.addInitScript(() => sessionStorage.setItem("shobha.splash", "1"));
for (const r of ROUTES) {
  await page.goto(BASE + r, { waitUntil: "load" });
  await page.evaluate(() => document.getElementById("splash")?.click());
  // Scroll one screen at a time (so scroll-driven reveals play as they would for a visitor) and stitch.
  const h = await page.evaluate(() => document.documentElement.scrollHeight);
  const vh = 844, parts = [];
  for (let y = 0; y < Math.min(h, 9000); y += vh) {
    await page.evaluate((y) => scrollTo(0, y), y);
    await page.waitForTimeout(450);
    parts.push(await page.screenshot());
  }
  const sharp = (await import("sharp")).default;
  const W = +process.argv[4] || 390;
  await sharp({ create: { width: W, height: parts.length * vh, channels: 3, background: "#000" } })
    .composite(parts.map((p, i) => ({ input: p, left: 0, top: i * vh })))
    .png().toFile(`${OUT}/${r.replaceAll("/", "_") || "_home"}.png`);
}
await browser.close();
console.log("pages done", errs);
