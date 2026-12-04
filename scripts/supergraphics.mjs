// npm run supergraphics
// Shapes decorative Telugu and Kannada words with HarfBuzz (correct conjuncts) and writes them
// as SVG outline paths to app/generated/supergraphics.json, so they cost no font download.
// Every word here is marked for review by a native speaker in docs/DECISIONS.md.
import fs from "node:fs/promises";
import * as hb from "harfbuzzjs";

const WORDS = {
  pattu: ["te", "పట్టు"],
  reshme: ["kn", "ರೇಷ್ಮೆ"],
  shobhaTe: ["te", "శోభ"],
  shobhaKn: ["kn", "ಶೋಭಾ"],
  swagatamTe: ["te", "స్వాగతం"],
  swagataKn: ["kn", "ಸ್ವಾಗತ"],
  pelli: ["te", "పెళ్ళి"],
  maduve: ["kn", "ಮದುವೆ"],
  raichur: ["kn", "ರಾಯಚೂರು"],
  adoni: ["te", "ఆదోని"],
  kurnool: ["te", "కర్నూలు"],
  nandyal: ["te", "నంద్యాల"],
  anantapur: ["te", "అనంతపురం"],
  rangu: ["te", "రంగు"],
};
const FONTS = { te: "scripts/fonts/AnekTelugu.ttf", kn: "scripts/fonts/AnekKannada.ttf" };

const fonts = {};
for (const [k, file] of Object.entries(FONTS)) {
  const face = new hb.Face(new hb.Blob(await fs.readFile(file)));
  const font = new hb.Font(face);
  font.setVariations([new hb.Variation("wght", 600)]);
  fonts[k] = { font, upem: face.upem };
}

const out = {};
for (const [key, [script, text]] of Object.entries(WORDS)) {
  const { font, upem } = fonts[script];
  const buf = new hb.Buffer();
  buf.addText(text);
  buf.guessSegmentProperties();
  hb.shape(font, buf);
  let x = 0;
  const parts = [];
  const pos = buf.getGlyphPositions();
  for (const [i, g] of buf.getGlyphInfos().entries()) {
    const p = pos[i];
    const d = font.glyphToPath(g.codepoint).replace(/-?\d+\.?\d*/g, (n) => String(Math.round(+n)));
    if (d) parts.push({ d, x: x + p.xOffset, y: p.yOffset });
    x += p.xAdvance;
  }
  // Font units are y-up; the component flips with scale(1,-1). Ascent/descent padding as a fraction of upem.
  out[key] = { text, script, width: Math.round(x), top: Math.round(upem * 1.05), bottom: Math.round(upem * 0.65), parts };
}
// Each word becomes a cached SVG file (painted through a CSS mask in currentColor), plus a tiny index of sizes.
await fs.mkdir("app/generated", { recursive: true });
await fs.mkdir("public/sg", { recursive: true });
const index = {};
for (const [key, w] of Object.entries(out)) {
  const h = w.top + w.bottom;
  const paths = w.parts.map((p) => `<path transform="translate(${p.x} ${p.y})" d="${p.d}"/>`).join("");
  await fs.writeFile(`public/sg/${key}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 ${-w.top} ${w.width} ${h}"><g transform="scale(1 -1)">${paths}</g></svg>`);
  index[key] = { text: w.text, script: w.script, w: w.width, h };
}
await fs.writeFile("app/generated/supergraphics.json", JSON.stringify(index));
console.log(`supergraphics: ${Object.keys(index).length} words -> public/sg/`);
