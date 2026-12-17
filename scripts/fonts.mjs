// node scripts/fonts.mjs (part of npm run build)
// Subsets the Latin display and UI fonts to the characters the site actually uses (keeping the variable
// weight axis), so the initial font payload stays inside the 120 KB budget. Output: public/fonts/.
import fs from "node:fs/promises";
import subsetFont from "subset-font";

const CHARS =
  " !\"#$%&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~" +
  " ©®°·×é–—‘’“”•…₹→←↓↑✦";
const FONTS = [
  ["@fontsource-variable/bodoni-moda/files/bodoni-moda-latin-wght-normal.woff2", "bodoni-roman.woff2"],
  ["@fontsource-variable/bodoni-moda/files/bodoni-moda-latin-wght-italic.woff2", "bodoni-italic.woff2"],
  ["@fontsource-variable/anek-latin/files/anek-latin-latin-wght-normal.woff2", "anek-latin.woff2"],
];

await fs.mkdir("public/fonts", { recursive: true });
let total = 0;
for (const [src, out] of FONTS) {
  const buf = await fs.readFile(`node_modules/${src}`);
  const sub = await subsetFont(buf, CHARS, { targetFormat: "woff2", variationAxes: out.startsWith("bodoni") ? { wght: { min: 400, max: 800 } } : { wght: { min: 300, max: 700 } } });
  await fs.writeFile(`public/fonts/${out}`, sub);
  total += sub.length;
  console.log(`fonts: ${out} ${(buf.length / 1024).toFixed(1)} → ${(sub.length / 1024).toFixed(1)} KB`);
}
console.log(`fonts: initial Latin fonts ${(total / 1024).toFixed(1)} KB`);
