// node scripts/postbuild.mjs (last step of npm run build)
// Writes sitemap.xml and robots.txt for SITE_URL, and fills the service worker's precache list.
import fs from "node:fs/promises";
import path from "node:path";

const OUT = "build/client";
// On Vercel, the production domain is used unless SITE_URL is set.
const SITE_URL =(process.env.SITE_URL ?? (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:5173")).replace(/\/$/, "");

async function walk(dir) {
  const out = [];
  for (const e of await fs.readdir(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...(await walk(p)));
    else out.push(p);
  }
  return out;
}

const pages = (await walk(OUT))
  .filter((f) => f.endsWith("index.html"))
  .map((f) => "/" + path.relative(OUT, path.dirname(f)).replaceAll("\\", "/"))
  .map((p) => (p === "/." || p === "/" ? "/" : `${p}`))
  .filter((p) => !["/offline", "/shortlist"].includes(p))
  .sort();

const today = new Date().toISOString().slice(0, 10);
await fs.writeFile(
  `${OUT}/sitemap.xml`,
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages
    .map((p) => `  <url><loc>${SITE_URL}${p === "/" ? "/" : p}</loc><lastmod>${today}</lastmod><priority>${p === "/" ? "1.0" : p.split("/").length > 2 ? "0.7" : "0.8"}</priority></url>`)
    .join("\n")}\n</urlset>\n`,
);
await fs.writeFile(`${OUT}/robots.txt`, `User-agent: *\nAllow: /\nDisallow: /shortlist\n\nSitemap: ${SITE_URL}/sitemap.xml\n`);

// Precache: the home, shortlist and offline pages, plus every script and stylesheet they reference.
const precache = new Set(["/", "/offline/", "/shortlist/", "/manifest.webmanifest", "/favicon.svg", "/icons/icon-192.png"]);
for (const page of ["index.html", "offline/index.html", "shortlist/index.html"]) {
  const html = await fs.readFile(`${OUT}/${page}`, "utf8");
  for (const m of html.matchAll(/(?:href|src)="(\/assets\/[^"]+)"/g)) precache.add(m[1]);
}
const version = Date.now().toString(36);
const sw = await fs.readFile(`${OUT}/sw.js`, "utf8");
await fs.writeFile(`${OUT}/sw.js`, `self.__PRECACHE = ${JSON.stringify([...precache])};\n` + sw.replace("__VERSION__", version));
console.log(`postbuild: sitemap (${pages.length} pages), robots.txt, sw.js precache (${precache.size} files)`);
