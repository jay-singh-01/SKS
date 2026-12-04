// node tests/focus.mjs <base> <out> : close-up shots of specific scenes at given scroll offsets.
import { chromium } from "@playwright/test";
const [BASE, OUT] = process.argv.slice(2);
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
const page = await ctx.newPage();
const errs = [];
page.on("pageerror", (e) => errs.push(e.message));
await page.goto(BASE + "/", { waitUntil: "load" });
await page.waitForTimeout(2500);
const shot = async (sel, frac, name) => {
  await page.evaluate(([sel, frac]) => {
    const el = document.querySelector(sel);
    const top = el.getBoundingClientRect().top + scrollY;
    scrollTo(0, top + (el.offsetHeight - innerHeight) * frac);
  }, [sel, frac]);
  await page.waitForTimeout(900);
  await page.screenshot({ path: `${OUT}/${name}.png` });
};
await shot("#stores", 0.0, "map-0");
await shot("#stores", 0.5, "map-50");
await shot("#stores", 1.0, "map-100");
await shot("#loom", 0.5, "loom-50");
await shot("#reels", 0.0, "reels");
await shot("#play", 1.0, "play-end");
await shot("#bridal", 0.35, "trunk-35");
await shot("#bridal", 0.6, "trunk-60");
await browser.close();
console.log("done", errs);
