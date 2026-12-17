// QA: drives every interactive module like a customer would and screenshots each step.
// node tests/interact.mjs [base] [outDir]
import { chromium } from "@playwright/test";
import fs from "node:fs/promises";

const [BASE = "http://localhost:3000", OUT = ".lh/ix"] = process.argv.slice(2);
await fs.rm(OUT, { recursive: true, force: true });
await fs.mkdir(OUT, { recursive: true });
const browser = await chromium.launch();
const ctx = await browser.newContext({
  viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true,
  geolocation: { latitude: 15.83, longitude: 78.05 }, permissions: ["geolocation"],
});
const page = await ctx.newPage();
const log = [];
page.on("pageerror", (e) => log.push("PAGEERROR " + e.message));
page.on("console", (m) => m.type() === "error" && log.push("CONSOLE " + m.text()));
let n = 0;
const shot = async (name) => page.screenshot({ path: `${OUT}/${String(++n).padStart(2, "0")}-${name}.png` });
const wait = (ms) => page.waitForTimeout(ms);
const step = async (name, fn) => {
  try {
    await fn();
    log.push(`ok   ${name}`);
  } catch (e) {
    log.push(`FAIL ${name}: ${e.message.split("\n")[0]}`);
    await shot(`FAIL-${name}`);
  }
};
const skipSplash = () => page.evaluate(() => document.getElementById("splash")?.click());
const scrollToSel = async (sel, block = "start") => {
  await page.evaluate(([s, b]) => document.querySelector(s).scrollIntoView({ block: b }), [sel, block]);
  await wait(900);
};

await page.goto(BASE + "/", { waitUntil: "load" });
await skipSplash();
await wait(1200);

await step("menu", async () => {
  await page.getByRole("button", { name: "Open menu" }).click();
  await wait(900);
  await shot("menu-open");
  await page.getByRole("button", { name: "Close menu" }).click();
  await wait(700);
});

await step("stories", async () => {
  await scrollToSel('[aria-label="New at the store"]', "center");
  await page.getByRole("button", { name: /^Raichur story/ }).click();
  await wait(1200);
  await shot("story-raichur");
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await wait(800);
  await shot("story-next");
  await page.keyboard.press("Escape");
  await wait(600);
});

await step("picker-nearest", async () => {
  await page.evaluate(() => scrollTo(0, 0));
  await wait(400);
  await page.getByRole("button", { name: "Find your nearest Shobha" }).first().click();
  await wait(1000);
  await page.getByRole("dialog").getByRole("button", { name: "Nearest to me" }).click();
  await wait(1200);
  await shot("picker-sorted");
  await page.keyboard.press("Escape");
  await wait(600);
});

await step("map-after-location", async () => {
  await page.evaluate(() => { const s = document.querySelector("#stores"); scrollTo(0, s.getBoundingClientRect().top + scrollY + s.offsetHeight - innerHeight); });
  await wait(1200);
  await shot("map-you");
});

await step("reels-doubletap", async () => {
  await scrollToSel("[role=feed]");
  const feed = page.locator("[role=feed]");
  await feed.evaluate((f) => f.scrollTo(0, f.clientHeight * 7)); // a catalogue reel (after the 7 films)
  await wait(1200);
  const box = await feed.boundingBox();
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  await wait(120);
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  await wait(300);
  await shot("reel-heart");
  await wait(700);
});

await step("dial", async () => {
  await scrollToSel("#play", "end");
  const dial = page.getByRole("slider", { name: "Colour dial" });
  await dial.scrollIntoViewIfNeeded();
  await wait(500);
  const b = await dial.boundingBox();
  const sx = b.x + b.width / 2, sy = b.y + 40;
  await page.mouse.move(sx, sy);
  await page.mouse.down();
  for (let i = 1; i <= 12; i++) { await page.mouse.move(sx - i * 18, sy); await wait(30); }
  await page.mouse.up();
  await wait(900);
  await shot("dial-turned");
});

await step("lens", async () => {
  await scrollToSel("#play");
  const img = page.locator("#play article img").first();
  const b = await img.boundingBox();
  await page.mouse.move(b.x + b.width * 0.5, b.y + b.height * 0.6);
  await page.mouse.down();
  await wait(600);
  await page.mouse.move(b.x + b.width * 0.55, b.y + b.height * 0.7);
  await wait(300);
  await shot("lens");
  await page.mouse.up();
});

await step("trunk", async () => {
  await page.evaluate(() => { const s = document.querySelector("#bridal"); scrollTo(0, s.getBoundingClientRect().top + scrollY + s.offsetHeight * 0.3); });
  await wait(1200);
  await shot("trunk");
});

await step("quiz", async () => {
  await scrollToSel("#find");
  await page.getByRole("button", { name: /A festival/ }).click();
  await wait(600);
  await page.getByRole("button", { name: "Peacock" }).click();
  await wait(600);
  await page.getByRole("button", { name: /5,000 – 15,000/ }).click();
  await wait(2200);
  await page.locator("#find li.unfold").first().scrollIntoViewIfNeeded();
  await shot("quiz-result");
});

await step("swipe-teaser", async () => {
  const card = page.locator("#find .touch-pan-y").last();
  await card.scrollIntoViewIfNeeded();
  await wait(600);
  await shot("swipe-before");
  const b = await card.boundingBox();
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
  await page.mouse.down();
  for (let i = 1; i <= 10; i++) { await page.mouse.move(b.x + b.width / 2 + i * 22, b.y + b.height / 2 + i * 2); await wait(25); }
  await shot("swipe-dragging");
  await page.mouse.up();
  await wait(800);
  await shot("swipe-after");
});

await step("bottom-bar", async () => {
  await page.mouse.wheel(0, -300);
  await page.evaluate(() => scrollBy(0, -200));
  await wait(700);
  await shot("bottom-bar");
});

await step("loom-to-collection", async () => {
  await page.evaluate(() => { const s = document.querySelector("#loom"); scrollTo(0, s.getBoundingClientRect().top + scrollY + 10); });
  await wait(1200);
  await page.locator("#loom a[href^='/collections/']").first().click();
  await wait(1800);
  await shot("collection-page");
  await page.evaluate(() => scrollTo(0, 900));
  await wait(900);
  await shot("collection-story");
});

await step("shortlist-share-card", async () => {
  await page.goto(BASE + "/shortlist", { waitUntil: "load" });
  await wait(1500);
  await shot("shortlist");
});

await step("discover", async () => {
  await page.goto(BASE + "/discover", { waitUntil: "load" });
  await wait(1800);
  await shot("discover");
  await page.getByRole("button", { name: "Save to my trunk" }).click();
  await wait(700);
  await shot("discover-after-save");
});

await step("counter-view", async () => {
  await page.goto(BASE + "/shortlist", { waitUntil: "load" });
  await wait(1200);
  await page.getByRole("button", { name: "Show at the counter" }).click();
  await wait(900);
  await shot("counter");
});

await step("desktop", async () => {
  const d = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await d.goto(BASE + "/", { waitUntil: "load" });
  await d.evaluate(() => document.getElementById("splash")?.click());
  await d.waitForTimeout(1500);
  await d.screenshot({ path: `${OUT}/${String(++n).padStart(2, "0")}-desktop-hero.png` });
  await d.evaluate(() => scrollTo(0, document.querySelector("#play").getBoundingClientRect().top + scrollY));
  await d.waitForTimeout(1200);
  await d.screenshot({ path: `${OUT}/${String(++n).padStart(2, "0")}-desktop-play.png` });
  await d.goto(BASE + "/stores/nandyal", { waitUntil: "load" });
  await d.waitForTimeout(1200);
  await d.screenshot({ path: `${OUT}/${String(++n).padStart(2, "0")}-desktop-store.png` });
  await d.close();
});

await browser.close();
console.log(log.join("\n"));
