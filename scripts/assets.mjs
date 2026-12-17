// node scripts/assets.mjs (part of npm run build)
// Generates brand assets into public/: favicon, PWA icons (incl. maskable), iOS startup images,
// the web manifest, and a 1200×630 Open Graph image for the home page, every store and every collection.
// Text is shaped with HarfBuzz into outlines (Bodoni Moda), so it renders identically on any build machine.
import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import * as hb from "harfbuzzjs";

const PUB = "public";
const INK = "#120b08", ZARI = "#C9A44C", IVORY = "#F7F1E3", MAROON = "#5A0F1E";
const ARCH = "M14 92V44C14 22 30 8 50 8s36 14 36 36v48";
const S = "M64 34c-2-7-8-11-15-11-9 0-15 5-15 12 0 16 31 10 31 28 0 8-7 14-16 14-8 0-14-4-17-11";

// --- text to SVG outline -------------------------------------------------------------------------
const fonts = {};
async function font(file, wght) {
  const key = `${file}:${wght}`;
  if (!fonts[key]) {
    const face = new hb.Face(new hb.Blob(await fs.readFile(file)));
    const f = new hb.Font(face);
    f.setVariations([new hb.Variation("wght", wght), new hb.Variation("opsz", 96)]);
    fonts[key] = { f, upem: face.upem };
  }
  return fonts[key];
}
/** Returns { svg, width } for text at a pixel size, baseline at y=0. */
async function textPath(text, size, { italic = false, wght = 380 } = {}) {
  const { f, upem } = await font(`scripts/fonts/BodoniModa${italic ? "-Italic" : ""}.ttf`, wght);
  const buf = new hb.Buffer();
  buf.addText(text);
  buf.guessSegmentProperties();
  hb.shape(f, buf);
  const pos = buf.getGlyphPositions();
  const s = size / upem;
  let x = 0;
  let d = "";
  for (const [i, g] of buf.getGlyphInfos().entries()) {
    d += `<path transform="translate(${((x + pos[i].xOffset) * s).toFixed(1)} 0) scale(${s} ${-s})" d="${f.glyphToPath(g.codepoint)}"/>`;
    x += pos[i].xAdvance;
  }
  return { svg: d, width: x * s };
}
async function fitText(text, maxWidth, size, opts) {
  let t = await textPath(text, size, opts);
  if (t.width > maxWidth) t = await textPath(text, size * (maxWidth / t.width), opts);
  return t;
}

const monogram = (x, y, scale, color = ZARI) =>
  `<g transform="translate(${x} ${y}) scale(${scale})" fill="none" stroke="${color}" stroke-linecap="round" stroke-linejoin="round"><path d="${ARCH}" stroke-width="4"/><path d="M22 92V46C22 27 35 16 50 16s28 11 28 30v46" stroke-width="1.2" opacity=".6"/><path d="${S}" stroke-width="5"/><circle cx="50" cy="4" r="2.4" fill="${color}" stroke="none"/></g>`;

const checks = (w, h, step = 36, op = 0.08) =>
  Array.from({ length: Math.ceil(w / step) }, (_, i) => `<path d="M${i * step} 0V${h}" stroke="${ZARI}" stroke-opacity="${op}"/>`).join("") +
  Array.from({ length: Math.ceil(h / step) }, (_, i) => `<path d="M0 ${i * step}H${w}" stroke="${ZARI}" stroke-opacity="${op}"/>`).join("");

const teeth = (w, y, n = 40) => Array.from({ length: n }, (_, i) => `<path d="M${(i * w) / n} ${y}l${w / n / 2} -14 ${w / n / 2} 14z" fill="${ZARI}"/>`).join("");

// --- icons -----------------------------------------------------------------------------------------
async function icons() {
  await fs.mkdir(`${PUB}/icons`, { recursive: true });
  const favicon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" rx="22" fill="${INK}"/>${monogram(14, 10, 0.72)}</svg>`;
  await fs.writeFile(`${PUB}/favicon.svg`, favicon);
  const icon = (pad) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" fill="${INK}"/><rect x="${pad}" y="${pad}" width="${512 - pad * 2}" height="${512 - pad * 2}" fill="none" stroke="${ZARI}" stroke-width="3" opacity=".5"/>${monogram(256 - (512 - pad * 3) / 2, 256 - (512 - pad * 3) / 2 + 6, (512 - pad * 3) / 100)}</svg>`);
  await sharp(icon(40)).resize(512).png().toFile(`${PUB}/icons/icon-512.png`);
  await sharp(icon(40)).resize(192).png().toFile(`${PUB}/icons/icon-192.png`);
  await sharp(icon(110)).resize(512).png().toFile(`${PUB}/icons/maskable-512.png`); // safe zone
  await sharp(icon(36)).resize(180).png().toFile(`${PUB}/icons/apple-touch-icon.png`);
  await sharp(icon(40)).resize(48).png().toFile(`${PUB}/favicon.png`);

  // iOS startup images (portrait): ink, monogram, wordmark, so launching from the Home Screen never flashes white.
  const sizes = [[430, 932, 3], [393, 852, 3], [390, 844, 3], [428, 926, 3], [375, 812, 3], [414, 896, 2], [375, 667, 2], [440, 956, 3], [402, 874, 3]];
  const word = await textPath("Shobha Sarees", 64, { italic: true });
  for (const [w, h, r] of sizes) {
    const W = w * r, H = h * r, m = Math.min(W, H) * 0.32;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect width="100%" height="100%" fill="${INK}"/>${monogram(W / 2 - m / 2, H / 2 - m * 0.75, m / 100)}<g fill="${IVORY}" transform="translate(${W / 2 - (word.width * r) / 2} ${H / 2 + m * 0.55}) scale(${r})">${word.svg}</g></svg>`;
    await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toFile(`${PUB}/icons/startup-${W}x${H}.png`);
  }

  await fs.writeFile(
    `${PUB}/manifest.webmanifest`,
    JSON.stringify(
      {
        name: "Shobha Sarees",
        short_name: "Shobha",
        description: "Five showrooms, one family of silk.",
        start_url: "/?source=pwa",
        scope: "/",
        display: "standalone",
        orientation: "portrait",
        background_color: INK,
        theme_color: INK,
        icons: [
          { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
          { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
          { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
        ],
        shortcuts: [
          { name: "Nearest store", url: "/visit", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
          { name: "My trunk", url: "/shortlist", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
        ],
      },
      null,
      2,
    ),
  );
}

// --- Open Graph images ----------------------------------------------------------------------------
async function og({ file, kicker, title, sub, photo, script, accent = MAROON }) {
  const W = 1200, H = 630;
  const photoW = photo ? 470 : 0;
  const textW = W - photoW - 150;
  const t = await fitText(title, textW, 112);
  const k = await textPath(kicker.toUpperCase(), 22, { wght: 500 });
  const s = sub ? await fitText(sub, textW, 34, { italic: true }) : null;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
    <defs><radialGradient id="g" cx="15%" cy="0%" r="90%"><stop offset="0" stop-color="${accent}" stop-opacity=".8"/><stop offset="1" stop-color="${INK}" stop-opacity="0"/></radialGradient></defs>
    <rect width="100%" height="100%" fill="${INK}"/><rect width="100%" height="100%" fill="url(#g)"/>${checks(W, H)}
    <rect x="24" y="24" width="${W - 48}" height="${H - 48}" fill="none" stroke="${ZARI}" stroke-width="3"/>
    <rect x="36" y="36" width="${W - 72}" height="${H - 72}" fill="none" stroke="${ZARI}" stroke-width="1" opacity=".6"/>
    ${teeth(W - 72, H - 40, 48).replace(/<path d="M/g, '<path transform="translate(36 0)" d="M')}
    ${monogram(70, 70, 0.9)}
    <g fill="${ZARI}" transform="translate(78 ${H / 2 - 40})">${k.svg}</g>
    <g fill="${IVORY}" transform="translate(74 ${H / 2 + 72})">${t.svg}</g>
    ${s ? `<g fill="${ZARI}" transform="translate(78 ${H / 2 + 140})">${s.svg}</g>` : ""}
  </svg>`;
  let img = sharp(Buffer.from(svg));
  if (script) {
    // The town in its own script, large and quiet on the right.
    const raw = await fs.readFile(script, "utf8");
    const sg = await sharp(Buffer.from(raw.replace("<g ", `<g fill="${ZARI}" fill-opacity=".55" `))).resize({ width: 470, height: 300, fit: "inside" }).png().toBuffer();
    img = sharp(await img.png().toBuffer()).composite([{ input: sg, left: W - 540, top: 170 }]);
  }
  if (photo) {
    const ph = await sharp(photo).resize(photoW, H - 120, { fit: "cover", position: "attention" }).toBuffer();
    const frame = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${photoW}" height="${H - 120}"><rect x="1.5" y="1.5" width="${photoW - 3}" height="${H - 123}" rx="18" fill="none" stroke="${ZARI}" stroke-width="3"/></svg>`);
    const mask = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${photoW}" height="${H - 120}"><rect width="100%" height="100%" rx="18"/></svg>`);
    const rounded = await sharp(ph).composite([{ input: mask, blend: "dest-in" }, { input: frame }]).png().toBuffer();
    img = sharp(await img.png().toBuffer()).composite([{ input: rounded, left: W - photoW - 60, top: 60 }]);
  }
  await img.jpeg({ quality: 84, mozjpeg: true }).toFile(file);
}

async function ogImages() {
  await fs.mkdir(`${PUB}/og`, { recursive: true });
  // Read content via a tiny transpile-free path: the content files are TS, so import the generated JSON + parse TS data minimally.
  const { stores, collections, manifest } = await loadContent();
  const photoFor = (key) => {
    if (!key) return null;
    const m = manifest[key];
    if (!m) return null;
    const w = m.widths.find((x) => x >= 768) ?? m.widths.at(-1);
    return `public/img/${key}-${w}.jpg`;
  };
  await og({ file: `${PUB}/og/home.jpg`, kicker: "Raichur · Adoni · Kurnool · Nandyal · Anantapur", title: "Shobha Sarees", sub: "Five towns. One family of silk.", photo: photoFor("hero"), accent: "#B3122E" });
  for (const s of stores) await og({ file: `${PUB}/og/store-${s.id}.jpg`, kicker: `${s.signageName}`, title: s.town, sub: "Come and feel the silk.", photo: null, script: `public/sg/${s.scriptName}.svg`, accent: "#B3122E" });
  for (const c of collections) await og({ file: `${PUB}/og/collection-${c.slug}.jpg`, kicker: c.region, title: c.name, sub: "At Shobha Sarees", photo: photoFor(c.cover), accent: c.colours[0] });
}

async function loadContent() {
  // Vite isn't running here, so use Node's built-in TypeScript type-stripping to import the content files.
  const stores = (await import("../content/stores.ts")).stores;
  const { collections } = await import("../content/collections.ts");
  const manifest = JSON.parse(await fs.readFile("app/generated/images.json", "utf8"));
  const catalogue = JSON.parse(await fs.readFile("app/generated/catalogue.json", "utf8"));
  for (const c of collections) {
    if (!c.cover || !manifest[c.cover]) c.cover = (catalogue.find((i) => i.weave === c.slug && i.featured) ?? catalogue.find((i) => i.weave === c.slug))?.id;
  }
  return { stores, collections, manifest };
}

await icons();
await ogImages();
console.log("assets: icons, startup images, manifest and OG images written to public/");
