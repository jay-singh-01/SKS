// npm run budgets (after npm run build). Fails if any performance budget from the brief is exceeded.
import fs from "node:fs/promises";
import { gzipSync } from "node:zlib";

const OUT = "build/client";
const KB = 1024;
const fail = [];
const gz = async (f) => gzipSync(await fs.readFile(f), { level: 9 }).length;

// 1. Initial-route JS per prerendered page ≤ 180 KB gzipped
for (const page of ["index.html", "stores/index.html", "collections/index.html", "stores/nandyal/index.html", "collections/banarasi/index.html"]) {
  const html = await fs.readFile(`${OUT}/${page}`, "utf8");
  const scripts = [...new Set([...html.matchAll(/\/assets\/[^"]+\.js/g)].map((m) => m[0]))];
  let total = 0;
  for (const s of scripts) total += await gz(`${OUT}${s}`);
  console.log(`JS  ${page.padEnd(34)} ${(total / KB).toFixed(1)} KB gz`);
  if (total > 180 * KB) fail.push(`${page}: initial JS ${(total / KB).toFixed(1)} KB > 180 KB`);
}

// 2. Hero image ≤ 120 KB (AVIF, 1080w)
const hero = (await fs.stat(`${OUT}/img/hero-1080.avif`)).size;
console.log(`IMG hero-1080.avif ${(hero / KB).toFixed(1)} KB`);
if (hero > 120 * KB) fail.push(`hero image ${(hero / KB).toFixed(1)} KB > 120 KB`);

// 3. Initial fonts ≤ 120 KB: the subset Latin display (roman + italic) and UI fonts in /fonts
let fontBytes = 0;
for (const f of await fs.readdir(`${OUT}/fonts`)) fontBytes += (await fs.stat(`${OUT}/fonts/${f}`)).size;
console.log(`FNT initial Latin fonts ${(fontBytes / KB).toFixed(1)} KB`);
if (fontBytes > 120 * KB) fail.push(`initial fonts ${(fontBytes / KB).toFixed(1)} KB > 120 KB`);

const assets = await fs.readdir(`${OUT}/assets`);
// 4. WebGL module ≤ 15 KB gz
const gl = assets.find((f) => f.startsWith("SilkShader-") && f.endsWith(".js"));
if (gl) {
  const s = await gz(`${OUT}/assets/${gl}`);
  console.log(`GL  ${gl} ${(s / KB).toFixed(1)} KB gz`);
  if (s > 15 * KB) fail.push(`WebGL module ${(s / KB).toFixed(1)} KB > 15 KB`);
}

if (fail.length) {
  console.error("\nBudget failures:\n- " + fail.join("\n- "));
  process.exit(1);
}
console.log("\nAll budgets met.");
