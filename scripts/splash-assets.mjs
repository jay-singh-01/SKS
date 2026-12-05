// node scripts/splash-assets.mjs (part of npm run build)
// Builds the assets for the "Unveiling" splash into app/generated/splash.json:
//   figure: the hero woman as gold contour line art (traced from content/stock/hero.jpg, or the owner's
//           content/photos/hero.jpg), in three tonal layers that draw one after another
//   word:   "Shobha" (Fraunces italic) and "SAREES" (Fraunces) as outlines, so the splash shows the
//           brand typeface before any font has loaded
import fs from "node:fs/promises";
import { existsSync } from "node:fs";
import sharp from "sharp";
import potrace from "potrace";
import * as hb from "harfbuzzjs";

const SRC = existsSync("content/photos/hero.jpg") ? "content/photos/hero.jpg" : "content/stock/hero.jpg";
const W = 600, H = 900; // same 2:3 frame as the hero photo
// Rough outline of the woman (600×900 space); everything outside is flattened so the wall leaves no lines.
const FIGURE = [[200, 55], [300, 40], [390, 90], [410, 230], [440, 330], [455, 520], [460, 900], [105, 900], [112, 600], [118, 420], [130, 300], [175, 200]];
const LEVELS = [[55, 1.6], [105, 1.15], [150, 0.75]]; // [grey threshold, stroke width]

const trace = (png) =>
  new Promise((res, rej) => potrace.trace(png, { turdSize: 140, optTolerance: 1.2, alphaMax: 1.2 }, (e, svg) => (e ? rej(e) : res(svg.match(/ d="([^"]+)"/)?.[1] ?? ""))));

// Split a path into subpaths and drop the stray near-straight slivers left by the mask edge.
function clean(d) {
  return d
    .replace(/-?\d+\.\d+/g, (n) => String(Math.round(+n)))
    .split(/(?=M)/)
    .filter((sub) => {
      const nums = sub.match(/-?\d+/g)?.map(Number) ?? [];
      const xs = nums.filter((_, i) => i % 2 === 0), ys = nums.filter((_, i) => i % 2 === 1);
      const w = Math.max(...xs) - Math.min(...xs), h = Math.max(...ys) - Math.min(...ys);
      return Math.min(w, h) > 10 && w * h > 400;
    });
}

async function figure() {
  const mask = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><polygon points="${FIGURE.map((p) => p.join(",")).join(" ")}" fill="white"/></svg>`);
  const grey = await sharp(SRC).resize(W, H, { fit: "cover", position: "centre" }).greyscale().blur(2.4).normalise().raw().toBuffer();
  const m = await sharp(mask).greyscale().blur(6).raw().toBuffer();
  const layers = [];
  for (const [lv, sw] of LEVELS) {
    const bin = Buffer.alloc(W * H);
    for (let i = 0; i < W * H; i++) bin[i] = grey[i] * (m[i] / 255) + 255 * (1 - m[i] / 255) < lv ? 0 : 255;
    const png = await sharp(bin, { raw: { width: W, height: H, channels: 1 } }).png().toBuffer();
    layers.push({ sw, paths: clean(await trace(png)) });
  }
  return { w: W, h: H, layers };
}

async function word(text, file, size, wght) {
  const face = new hb.Face(new hb.Blob(await fs.readFile(file)));
  const font = new hb.Font(face);
  font.setVariations([new hb.Variation("wght", wght), new hb.Variation("opsz", 144)]);
  const buf = new hb.Buffer();
  buf.addText(text);
  buf.guessSegmentProperties();
  hb.shape(font, buf);
  const s = size / face.upem;
  const pos = buf.getGlyphPositions();
  let x = 0;
  const glyphs = [];
  for (const [i, g] of buf.getGlyphInfos().entries()) {
    const d = font.glyphToPath(g.codepoint).replace(/-?\d+\.?\d*/g, (n) => String(Math.round(+n)));
    if (d) glyphs.push({ d, x: Math.round((x + pos[i].xOffset) * s) });
    x += pos[i].xAdvance;
  }
  return { w: Math.round(x * s), size, scale: s, glyphs, ascent: Math.round(size * 0.95), descent: Math.round(size * 0.3) };
}

const out = {
  figure: await figure(),
  shobha: await word("Shobha", "scripts/fonts/Fraunces-Italic.ttf", 120, 420),
  sarees: await word("SAREES", "scripts/fonts/Fraunces.ttf", 28, 500),
};
await fs.mkdir("app/generated", { recursive: true });
await fs.writeFile("app/generated/splash.json", JSON.stringify(out));
const n = out.figure.layers.reduce((a, l) => a + l.paths.length, 0);
console.log(`splash: figure ${n} strokes, ${(JSON.stringify(out).length / 1024).toFixed(1)} KB`);
