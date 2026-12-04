// node tests/sheet.mjs <dir> <prefix> <out> [cols] : contact sheet of screenshots for visual review
import sharp from "sharp";
import fs from "node:fs";
const [dir, prefix, out, colsArg] = process.argv.slice(2);
const files = fs.readdirSync(dir).filter((f) => f.startsWith(prefix) && f.endsWith(".png")).sort();
const cols = +(colsArg ?? 6), W = 260, H = Math.round(260 * 844 / 390);
const rows = Math.ceil(files.length / cols);
const comps = [];
for (const [i, f] of files.entries()) {
  const img = await sharp(`${dir}/${f}`).resize(W, H, { fit: "cover", position: "top" }).toBuffer();
  comps.push({ input: img, left: (i % cols) * (W + 8), top: Math.floor(i / cols) * (H + 8) });
}
await sharp({ create: { width: cols * (W + 8), height: rows * (H + 8), channels: 3, background: "#555" } }).composite(comps).jpeg({ quality: 72 }).toFile(out);
console.log(out, files.length);
