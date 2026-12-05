// node tests/strip.mjs <dir> <out> [names...] : side-by-side strips of full-page screenshots (scaled, capped height)
import sharp from "sharp";
import fs from "node:fs";
const [dir, out, ...names] = process.argv.slice(2);
const files = (names.length ? names : fs.readdirSync(dir)).filter((f) => f.endsWith(".png"));
const W = 300, MAXH = 2600;
const imgs = [];
for (const f of files) {
  const buf = await sharp(`${dir}/${f}`).resize({ width: W }).toBuffer();
  const m = await sharp(buf).metadata();
  imgs.push(await sharp(buf).extract({ left: 0, top: 0, width: W, height: Math.min(m.height, MAXH) }).toBuffer());
}
const heights = await Promise.all(imgs.map(async (b) => (await sharp(b).metadata()).height));
await sharp({ create: { width: files.length * (W + 10), height: Math.max(...heights), channels: 3, background: "#555" } })
  .composite(imgs.map((b, i) => ({ input: b, left: i * (W + 10), top: 0 })))
  .jpeg({ quality: 70 }).toFile(out);
console.log(out, files.join(" "));
