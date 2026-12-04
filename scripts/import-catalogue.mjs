// npm run import:catalogue
// Builds content/catalogue.csv from:
//   1. files dropped in content/catalogues/<supplier-id>/ (images; PDFs if `pdftoppm` is installed)
//   2. supplier catalogue pages listed in content/suppliers.json (catalogueUrls)
//   3. URLs in content/catalogues/<supplier-id>/sources.txt (image or page URLs)
// One request at a time, with a delay, honouring robots.txt. Rows with locked=yes are never touched.
import fs from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import sharp from "sharp";
import { readCsv, writeCsv } from "./lib/csv.mjs";
import { colourFamily, guessWeave, slugify } from "./lib/catalogue-rules.mjs";

const ROOT = "content/catalogues";
const CSV = "content/catalogue.csv";
const UA = "ShobhaSareesCatalogueBot/1.0 (+catalogue import for an authorised retailer)";
const DELAY = 1200;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const suppliers = JSON.parse(await fs.readFile("content/suppliers.json", "utf8"));

const log = [];
const robotsCache = new Map();

async function allowedByRobots(url) {
  const u = new URL(url);
  if (!robotsCache.has(u.origin)) {
    let rules = [];
    try {
      const res = await fetch(`${u.origin}/robots.txt`, { headers: { "user-agent": UA } });
      if (res.ok) {
        let applies = false;
        for (const line of (await res.text()).split(/\r?\n/)) {
          const [k, ...v] = line.split(":");
          const key = k.trim().toLowerCase();
          const val = v.join(":").trim();
          if (key === "user-agent") applies = val === "*" || UA.toLowerCase().includes(val.toLowerCase());
          else if (applies && key === "disallow" && val) rules.push(val);
        }
      }
    } catch {}
    robotsCache.set(u.origin, rules);
  }
  return !robotsCache.get(u.origin).some((p) => u.pathname.startsWith(p));
}

async function get(url) {
  if (!(await allowedByRobots(url))) throw new Error("disallowed by robots.txt");
  await sleep(DELAY);
  const res = await fetch(url, { headers: { "user-agent": UA } });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res;
}

// Walks the HTML in order, pairing each product image with the next title-like text.
function extractItems(html, baseUrl) {
  const items = [];
  const seen = new Set();
  let pending = null;
  const re = /(?:data-src|src)="([^"]+\.(?:jpe?g|png|webp)(?:\?[^"]*)?)"|class="[^"]*(?:title|name)[^"]*"[^>]*>\s*([^<]{3,120})</gi;
  for (const m of html.matchAll(re)) {
    if (m[1]) {
      const abs = new URL(m[1].replace(/&amp;/g, "&"), baseUrl).href;
      if (/logo|icon|payment|banner|slider|capture|sprite|placeholder/i.test(abs)) continue;
      if (!seen.has(abs)) pending = abs;
    } else if (m[2] && pending) {
      const name = m[2].replace(/\s+/g, " ").trim();
      if (/collections?$|help|about/i.test(name)) continue;
      seen.add(pending);
      items.push({ image: pending, name });
      pending = null;
    }
  }
  return items;
}

async function aHash(buf) {
  const px = await sharp(buf).greyscale().resize(8, 8, { fit: "fill" }).raw().toBuffer();
  const avg = px.reduce((a, b) => a + b, 0) / px.length;
  return [...px].map((p) => (p > avg ? 1 : 0)).join("");
}
const hamming = (a, b) => [...a].filter((c, i) => c !== b[i]).length;

const existing = existsSync(CSV) ? readCsv(await fs.readFile(CSV, "utf8")) : [];
const byId = new Map(existing.map((r) => [r.id, r]));
const hashes = existing.filter((r) => r.hash).map((r) => r.hash);

async function addItem(supplier, name, buf, source) {
  if (!name.trim()) return log.push(`skip unnamed ${source}`);
  if (supplier.exclude && new RegExp(supplier.exclude, "i").test(name + " " + source)) return log.push(`skip excluded ${source}`);
  const meta = await sharp(buf).metadata();
  if (!meta.width || meta.width < 300 || meta.height < 300) return log.push(`skip tiny ${source}`);
  const hash = await aHash(buf);
  if (hashes.some((h) => hamming(h, hash) <= 4)) return log.push(`skip duplicate ${source}`);
  hashes.push(hash);
  const id = `${supplier.id}-${slugify(name)}`.slice(0, 60);
  if (byId.get(id)?.locked === "yes") return;
  const dir = path.join(ROOT, supplier.id, "imported");
  await fs.mkdir(dir, { recursive: true });
  const file = path.join(dir, `${id}.jpg`);
  await sharp(buf).rotate().jpeg({ quality: 90 }).toFile(file);
  const { dominant } = await sharp(buf).resize(64, 64, { fit: "cover", position: "centre" }).stats();
  const hex = "#" + [dominant.r, dominant.g, dominant.b].map((n) => n.toString(16).padStart(2, "0")).join("");
  const prev = byId.get(id) ?? {};
  byId.set(id, {
    id,
    name: prev.name || name,
    weave: prev.weave || guessWeave(name, supplier),
    colours: prev.colours || colourFamily(dominant),
    colourHex: hex,
    supplier: supplier.id,
    stores: prev.stores || "",
    availability: prev.availability || "order",
    featured: prev.featured || "",
    image: file.replaceAll("\\", "/"),
    source,
    hash,
    locked: prev.locked || "",
  });
  console.log("  +", id);
}

for (const supplier of suppliers) {
  const dir = path.join(ROOT, supplier.id);
  await fs.mkdir(dir, { recursive: true });
  console.log(`\n${supplier.name}`);

  // 1. Local files
  for (const f of await fs.readdir(dir)) {
    const full = path.join(dir, f);
    if (/\.(jpe?g|png|webp)$/i.test(f)) {
      await addItem(supplier, f.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " "), await fs.readFile(full), `file:${f}`);
    } else if (/\.pdf$/i.test(f)) {
      try {
        const out = path.join(dir, "pdf-pages");
        await fs.mkdir(out, { recursive: true });
        execFileSync("pdftoppm", ["-jpeg", "-r", "110", full, path.join(out, f.replace(/\.pdf$/i, ""))]);
        for (const p of await fs.readdir(out)) await addItem(supplier, `${f.replace(/\.pdf$/i, "")} page ${p.match(/(\d+)\.jpg$/)?.[1]}`, await fs.readFile(path.join(out, p)), `pdf:${f}`);
      } catch (e) {
        log.push(`PDF ${f}: install poppler (pdftoppm) to extract pages (${e.message})`);
      }
    }
  }

  // 2 + 3. Catalogue pages and sources.txt
  const urls = [...(supplier.catalogueUrls ?? [])];
  const sourcesFile = path.join(dir, "sources.txt");
  if (existsSync(sourcesFile)) urls.push(...(await fs.readFile(sourcesFile, "utf8")).split(/\r?\n/).filter((l) => /^https?:/.test(l.trim())));
  for (const url of urls) {
    try {
      if (/\.(jpe?g|png|webp)(\?|$)/i.test(url)) {
        const res = await get(url);
        await addItem(supplier, decodeURIComponent(path.basename(new URL(url).pathname)).replace(/\.[^.]+$/, ""), Buffer.from(await res.arrayBuffer()), url);
        continue;
      }
      const html = await (await get(url)).text();
      const items = extractItems(html, url);
      console.log(`  ${url}: ${items.length} items`);
      for (const item of items) {
        try {
          const res = await get(item.image);
          await addItem(supplier, item.name, Buffer.from(await res.arrayBuffer()), item.image);
        } catch (e) {
          log.push(`image ${item.image}: ${e.message}`);
        }
      }
    } catch (e) {
      log.push(`${supplier.id} ${url}: ${e.message}`);
      console.warn(`  ! ${url}: ${e.message}`);
    }
  }
}

const rows = [...byId.values()].sort((a, b) => a.id.localeCompare(b.id));
await fs.writeFile(CSV, writeCsv(rows));
await fs.writeFile(path.join(ROOT, "import-log.txt"), log.join("\n") + "\n");
console.log(`\n${rows.length} catalogue items in ${CSV}. ${log.length} notes in ${ROOT}/import-log.txt`);
