// node scripts/splash-assets.mjs (part of npm run build)
// Builds the assets for the "Woven Name" splash into app/generated/splash.json:
//   word:   "Shobha" (Bodoni Moda italic) and "SAREES" (Bodoni Moda) as outlines, so the splash shows the
//           brand typeface before any font has loaded
import fs from "node:fs/promises";
import * as hb from "harfbuzzjs";

async function word(text, file, size, wght) {
  const face = new hb.Face(new hb.Blob(await fs.readFile(file)));
  const font = new hb.Font(face);
  font.setVariations([new hb.Variation("wght", wght), new hb.Variation("opsz", 96)]);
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
  shobha: await word("Shobha", "scripts/fonts/BodoniModa-Italic.ttf", 120, 500),
  sarees: await word("SAREES", "scripts/fonts/BodoniModa.ttf", 28, 600),
};
await fs.mkdir("app/generated", { recursive: true });
await fs.writeFile("app/generated/splash.json", JSON.stringify(out));
console.log(`splash: wordmark ${(JSON.stringify(out).length / 1024).toFixed(1)} KB`);
