// npm run fetch:videos
// Downloads hand-picked free-licence saree clips from Pexels (Pexels License: free for commercial use,
// no attribution required; credits kept anyway) into .cache/stock-videos/, then compresses each into a
// small portrait clip at content/videos/<slot>.mp4 (committed). scripts/videos.mjs prepares them for the site.
// These are mood footage, never presented as filmed in our showrooms.
import fs from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import ffmpeg from "ffmpeg-static";

const CACHE = ".cache/stock-videos";
const OUT = "content/videos";
// [slot, Pexels id, title, weave (collection slug) or ""]
export const PICKS = [
  ["drape-1", 36423364, "Saffron silk with a woven border", ""],
  ["drape-2", 38614361, "Royal-blue silk with a zari border", ""],
  ["drape-3", 36419491, "Teal silk on the temple steps", ""],
  ["drape-4", 40080132, "Bridal green, chosen at the counter", "bridal"],
  ["drape-5", 36520414, "Black designer drape", "fancy-designer"],
  ["drape-6", 36520406, "Black and silver, styled", "fancy-designer"],
  ["drape-7", 40080131, "Wedding day, in full silk", "bridal"],
  // 40080138 (saree shop) left out: another retailer's sign is visible.
];

await fs.mkdir(CACHE, { recursive: true });
await fs.mkdir(OUT, { recursive: true });
const credits = [];
for (const [slot, id, title, weave] of PICKS) {
  const raw = path.join(CACHE, `${id}.mp4`);
  const out = path.join(OUT, `${slot}.mp4`);
  try {
    if (!existsSync(raw)) {
      const res = await fetch(`https://www.pexels.com/download/video/${id}/`, { headers: { "user-agent": "Mozilla/5.0" }, redirect: "follow" });
      if (!res.ok || !res.headers.get("content-type")?.includes("video")) throw new Error(`HTTP ${res.status} ${res.headers.get("content-type")}`);
      await fs.writeFile(raw, Buffer.from(await res.arrayBuffer()));
    }
    if (!existsSync(out)) {
      // Portrait 720×1280 crop, first 10 s, muted, compact (committable) source clip.
      execFileSync(ffmpeg, ["-y", "-loglevel", "error", "-i", raw, "-t", "10", "-an",
        "-vf", "scale=720:1280:force_original_aspect_ratio=increase,crop=720:1280,fps=30",
        "-c:v", "libx264", "-preset", "slow", "-crf", "24", "-pix_fmt", "yuv420p", "-movflags", "+faststart", out]);
    }
    credits.push({ slot, title, weave, source: `https://www.pexels.com/video/${id}/`, licence: "Pexels License" });
    console.log("ok", slot, `${((await fs.stat(out)).size / 1024).toFixed(0)} KB`);
  } catch (e) {
    console.warn("skip", slot, id, e.message);
  }
}
await fs.writeFile(path.join(OUT, "credits.json"), JSON.stringify(credits, null, 2));
console.log(`${credits.length}/${PICKS.length} clips ready in ${OUT}`);
