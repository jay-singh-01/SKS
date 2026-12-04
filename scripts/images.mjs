// npm run images
// Turns every source image into AVIF + WebP + JPEG at 480/768/1080/1440 widths, 
// dominant colour (shown while the image loads), and writes app/generated/images.json + catalogue.json.
// Sources, in priority order for the same key:
//   content/photos/<slot>.jpg   (the owner's own photos; override a stock slot by using its name)
//   content/stock/<slot>.jpg    (free-licence mood photos, credits in content/stock/credits.json)
//   content/catalogue.csv rows  (supplier catalogue items)
import fs from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { readCsv } from "./lib/csv.mjs";

const OUT = "public/img";
const GEN = "app/generated";
const WIDTHS = [480, 768, 1080, 1440];
await fs.mkdir(OUT, { recursive: true });
await fs.mkdir(GEN, { recursive: true });

const sources = new Map(); // key -> { file, alt, credit, licence, source, kind }

const stockCredits = existsSync("content/stock/credits.json") ? JSON.parse(await fs.readFile("content/stock/credits.json", "utf8")) : [];
for (const c of stockCredits) sources.set(c.slot, { file: `content/stock/${c.file}`, alt: c.alt, credit: c.credit, licence: c.licence, source: c.source, kind: "stock" });

const catalogue = existsSync("content/catalogue.csv") ? readCsv(await fs.readFile("content/catalogue.csv", "utf8")) : [];
for (const r of catalogue) if (r.image && existsSync(r.image)) sources.set(r.id, { file: r.image, alt: r.name, credit: "", licence: "supplier", source: r.source, kind: "catalogue" });

if (existsSync("content/photos")) {
  const altFile = "content/photos/alt.json";
  const alts = existsSync(altFile) ? JSON.parse(await fs.readFile(altFile, "utf8")) : {};
  for (const f of await fs.readdir("content/photos")) {
    if (!/\.(jpe?g|png|webp)$/i.test(f)) continue;
    const key = f.replace(/\.[^.]+$/, "");
    sources.set(key, { file: `content/photos/${f}`, alt: alts[key] ?? sources.get(key)?.alt ?? "", credit: "", licence: "own", source: "", kind: "own" });
  }
}

const manifestFile = path.join(GEN, "images.build.json"); // full cache for this script
const prev = existsSync(manifestFile) ? JSON.parse(await fs.readFile(manifestFile, "utf8")) : {};
const manifest = {};
let made = 0;

for (const [key, src] of sources) {
  const stat = await fs.stat(src.file);
  const stamp = `${stat.size}-${Math.round(stat.mtimeMs)}`;
  const last = WIDTHS.filter((w) => w <= (prev[key]?.w ?? 0)).at(-1) ?? 480;
  if (prev[key]?.stamp === stamp && existsSync(path.join(OUT, `${key}-${last}.avif`))) {
    manifest[key] = { ...prev[key], alt: src.alt, credit: src.credit, licence: src.licence, source: src.source, kind: src.kind };
    continue;
  }
  const img = sharp(src.file).rotate();
  const meta = await img.metadata();
  const [w, h] = (meta.orientation ?? 1) >= 5 ? [meta.height, meta.width] : [meta.width, meta.height];
  const widths = WIDTHS.filter((x) => x <= w);
  if (!widths.length) widths.push(w);
  for (const width of widths) {
    const r = sharp(src.file).rotate().resize({ width });
    await Promise.all([
      r.clone().avif({ quality: 52, effort: 4 }).toFile(path.join(OUT, `${key}-${width}.avif`)),
      r.clone().webp({ quality: 74 }).toFile(path.join(OUT, `${key}-${width}.webp`)),
      r.clone().jpeg({ quality: 78, mozjpeg: true }).toFile(path.join(OUT, `${key}-${width}.jpg`)),
    ]);
  }
  const { dominant } = await sharp(src.file).resize(64).stats();
  manifest[key] = {
    w, h, widths, stamp,
    color: `rgb(${dominant.r},${dominant.g},${dominant.b})`,
    alt: src.alt, credit: src.credit, licence: src.licence, source: src.source, kind: src.kind,
  };
  made++;
  process.stdout.write(".");
}

await fs.writeFile(manifestFile, JSON.stringify(manifest));
// Slim manifest for the browser bundle: only what <Picture> needs.
await fs.writeFile(
  path.join(GEN, "images.json"),
  JSON.stringify(Object.fromEntries(Object.entries(manifest).map(([k, m]) => [k, { w: m.w, h: m.h, widths: m.widths, color: m.color, alt: m.alt, kind: m.kind }]))),
);
await fs.writeFile(
  path.join(GEN, "catalogue.json"),
  JSON.stringify(
    catalogue
      .filter((r) => manifest[r.id])
      .map(({ id, name, weave, colours, colourHex, supplier, stores, availability, featured }) => ({
        id, name, weave, colours: colours.split(/[;|]/).filter(Boolean), colourHex, supplier,
        stores: stores.split(/[;|]/).filter(Boolean), availability, featured: featured === "yes",
      })),
  ),
);
console.log(`\nimages: ${Object.keys(manifest).length} ready (${made} processed)`);
