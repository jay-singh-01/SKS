import { chromium } from "@playwright/test";
const browser = await chromium.launch();
const page = await (await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })).newPage();
await page.goto("http://localhost:3000/", { waitUntil: "load" });
await page.evaluate(() => document.getElementById("splash")?.click());
await page.waitForTimeout(800);
await page.evaluate(() => document.querySelector('[aria-label="New at the store"]').scrollIntoView({ block: "center" }));
await page.waitForTimeout(500);
await page.getByRole("button", { name: /^Raichur story/ }).click();
await page.waitForTimeout(1500);
console.log(await page.evaluate(() => {
  const d = document.querySelector("[role=dialog]");
  const img = d.querySelector("img"), pic = img.parentElement, wrap = pic.parentElement;
  const r = (e) => { const b = e.getBoundingClientRect(); return `${e.tagName} ${Math.round(b.width)}x${Math.round(b.height)} @${Math.round(b.top)} disp=${getComputedStyle(e).display}`; };
  return [d.innerHTML.slice(0, 600), performance.getEntriesByType("resource").map((e) => e.name.split("/").pop()).filter((n) => /Picture|StoryViewer|shared/.test(n)).join(","), "wrapclass " + wrap.className + " style=" + wrap.getAttribute("style"), r(d), r(wrap), r(pic), r(img), "natural " + img.naturalWidth + "x" + img.naturalHeight, "class " + img.className].join("\n");
}));
await browser.close();
