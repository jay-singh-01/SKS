// node tests/shots.mjs [baseUrl] [outDir]
// Award self-review capture: screenshots of every route and scroll stops through the home page at
// 390×844 and 360×800 (mobile Chrome emulation, touch), and logs console errors.
import { chromium } from "@playwright/test";
import fs from "node:fs/promises";

const BASE = process.argv[2] ?? "http://localhost:4173";
const OUT = process.argv[3] ?? "test-results/shots";
const ROUTES = ["/", "/stores", "/stores/nandyal", "/collections", "/collections/banarasi", "/bridal", "/discover", "/visit", "/shortlist", "/care", "/about", "/offline", "/nope"];
const SIZES = [[390, 844], [360, 800]];
const homeOnly = process.argv.includes("--home");

await fs.mkdir(OUT, { recursive: true });
const browser = await chromium.launch();
const errors = [];
for (const [w, h] of SIZES) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, isMobile: true, hasTouch: true, reducedMotion: "no-preference" });
  const page = await ctx.newPage();
  page.on("console", (m) => m.type() === "error" && errors.push(`${w} ${page.url()}: ${m.text()}`));
  page.on("pageerror", (e) => errors.push(`${w} ${page.url()}: ${e.message}`));

  // Home: splash, then scroll stops
  await page.goto(BASE + "/", { waitUntil: "load" });
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${OUT}/${w}-home-00-splash.png` });
  await page.waitForTimeout(2600);
  const total = await page.evaluate(() => document.documentElement.scrollHeight);
  let i = 1;
  for (let y = 0; y < total; y += Math.round(h * 0.85)) {
    await page.evaluate((y) => window.scrollTo(0, y), y);
    await page.waitForTimeout(700);
    await page.screenshot({ path: `${OUT}/${w}-home-${String(i++).padStart(2, "0")}.png` });
  }
  if (!homeOnly) {
    for (const r of ROUTES.slice(1)) {
      await page.goto(BASE + r, { waitUntil: "load" });
      await page.waitForTimeout(1200);
      await page.screenshot({ path: `${OUT}/${w}-route${r.replaceAll("/", "_")}.png` });
    }
  }
  await ctx.close();
}
await browser.close();
await fs.writeFile(`${OUT}/console-errors.txt`, errors.join("\n") + "\n");
console.log(`shots in ${OUT}; ${errors.length} console errors`);
if (errors.length) console.log(errors.slice(0, 15).join("\n"));
