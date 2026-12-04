// node tests/trace.mjs <url> [cssToInject] : 4x CPU throttle trace, summarises main-thread event time by name.
import { chromium } from "@playwright/test";
const [url, css, cores] = process.argv.slice(2);
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2, javaScriptEnabled: process.env.NOJS !== "1" });
const page = await ctx.newPage();
const cdp = await ctx.newCDPSession(page);
await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
if (cores) await page.addInitScript((c) => Object.defineProperty(navigator, "hardwareConcurrency", { get: () => +c }), cores);
if (css) await page.addInitScript((css) => document.addEventListener("DOMContentLoaded", () => { const s = document.createElement("style"); s.textContent = css; document.head.append(s); }), css);
await browser.startTracing(page, { categories: ["devtools.timeline", "disabled-by-default-devtools.timeline"] });
await page.goto(url, { waitUntil: "load" });
await page.waitForTimeout(5000);
const buf = await browser.stopTracing();
const events = JSON.parse(buf.toString()).traceEvents;
const main = events.find((e) => e.name === "thread_name" && e.args?.name === "CrRendererMain");
const by = {};
let long = 0;
for (const e of events) {
  if (e.tid !== main?.tid || e.ph !== "X" || !e.dur) continue;
  if (e.name === "RunTask" && e.dur > 50000) long += e.dur - 50000;
  by[e.name] = (by[e.name] ?? 0) + e.dur;
}
console.log("TBT-ish (ms):", Math.round(long / 1000));
const fc = {};
for (const e of events) if (e.tid === main?.tid && e.ph === "X" && ["FunctionCall", "TimerFire", "FireAnimationFrame", "EventDispatch"].includes(e.name)) { const k = e.name + " " + (e.args?.data?.url ?? "").split("/").pop() + ":" + (e.args?.data?.functionName ?? e.args?.data?.type ?? ""); fc[k] = (fc[k] ?? 0) + e.dur; }
console.log(Object.entries(fc).sort((a, b) => b[1] - a[1]).slice(0, 10).map(([k, v]) => k + "=" + Math.round(v / 1000)).join("\n"));
console.log(Object.entries(by).filter(([k]) => k !== "RunTask").sort((a, b) => b[1] - a[1]).slice(0, 14).map(([k, v]) => `${k}:${Math.round(v / 1000)}`).join("  "));
// TOP-ULT: largest style recalcs
const t0 = events.find((e) => e.name === "navigationStart")?.ts ?? 0;
console.log(events.filter((e) => e.tid === main?.tid && e.name === "UpdateLayoutTree" && e.dur).sort((a, b) => b.dur - a.dur).slice(0, 8).map((e) => `ULT @${Math.round((e.ts - t0) / 1000)}ms ${Math.round(e.dur / 1000)}ms els=${e.args?.elementCount ?? "?"}`).join("\n"));
console.log("ULT count", events.filter((e) => e.tid === main?.tid && e.name === "UpdateLayoutTree").length);

// Breakdown of the three longest tasks: child events by name.
const tasks = events.filter((e) => e.tid === main?.tid && e.name === "RunTask" && e.dur > 80000).sort((a, b) => b.dur - a.dur).slice(0, 3);
for (const t of tasks) {
  const kids = {};
  for (const e of events) if (e.tid === main.tid && e.ph === "X" && e !== t && e.ts >= t.ts && e.ts + (e.dur ?? 0) <= t.ts + t.dur && e.name !== "RunTask") kids[e.name] = (kids[e.name] ?? 0) + (e.dur ?? 0);
  console.log(`TASK ${Math.round(t.dur / 1000)}ms:`, Object.entries(kids).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([k, v]) => `${k}=${Math.round(v / 1000)}`).join(" "));
}
await browser.close();
