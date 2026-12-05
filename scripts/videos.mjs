// npm run videos (part of npm run build)
// Transcodes the owner's clips in content/videos/ (mp4, mov, m4v, webm) for phones: 720×1280 portrait
// H.264, about 1.2 Mbps, no audio, fast-start; plus an AVIF poster from the first second.
// Writes public/video/<slot>.mp4, public/video/<slot>.avif and app/generated/videos.json.
// Cached by file size and modified time. Skips quietly when there are no clips.
import fs from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import sharp from "sharp";

const SRC = "content/videos";
const OUT = "public/video";
const GEN = "app/generated/videos.json";
await fs.mkdir("app/generated", { recursive: true });

const clips = existsSync(SRC) ? (await fs.readdir(SRC)).filter((f) => /\.(mp4|mov|m4v|webm)$/i.test(f)) : [];
const prev = existsSync(GEN) ? JSON.parse(await fs.readFile(GEN, "utf8")) : {};
const manifest = {};

let ffmpeg = null;
if (clips.length) {
  try {
    ffmpeg = (await import("ffmpeg-static")).default;
    if (!ffmpeg || !existsSync(ffmpeg)) throw new Error("binary missing");
  } catch (e) {
    console.warn(`videos: ffmpeg-static unavailable (${e.message}); run "npm install-scripts approve ffmpeg-static && npm rebuild ffmpeg-static"`);
    ffmpeg = null;
  }
}

await fs.mkdir(OUT, { recursive: true });
for (const f of clips) {
  const slot = f.replace(/\.[^.]+$/, "");
  const src = path.join(SRC, f);
  const st = await fs.stat(src);
  const stamp = `${st.size}-${Math.round(st.mtimeMs)}`;
  const mp4 = path.join(OUT, `${slot}.mp4`), poster = path.join(OUT, `${slot}.avif`);
  if (prev[slot]?.stamp === stamp && existsSync(mp4) && existsSync(poster)) {
    manifest[slot] = prev[slot];
    continue;
  }
  if (!ffmpeg) continue;
  // Portrait 720×1280: scale to cover, centre-crop. Max 12 s, muted, fast-start for instant playback.
  execFileSync(ffmpeg, [
    "-y", "-loglevel", "error", "-i", src, "-t", "12", "-an",
    "-vf", "scale=720:1280:force_original_aspect_ratio=increase,crop=720:1280,fps=30",
    "-c:v", "libx264", "-profile:v", "main", "-preset", "slow", "-b:v", "1200k", "-maxrate", "1600k", "-bufsize", "2400k",
    "-pix_fmt", "yuv420p", "-movflags", "+faststart", mp4,
  ]);
  const frame = path.join(OUT, `${slot}.poster.jpg`);
  execFileSync(ffmpeg, ["-y", "-loglevel", "error", "-ss", "1", "-i", mp4, "-frames:v", "1", frame]);
  const { dominant } = await sharp(frame).resize(64).stats();
  await sharp(frame).avif({ quality: 50 }).toFile(poster);
  await fs.rm(frame);
  manifest[slot] = { stamp, w: 720, h: 1280, color: `rgb(${dominant.r},${dominant.g},${dominant.b})`, bytes: (await fs.stat(mp4)).size };
  console.log(`videos: ${slot} → ${(manifest[slot].bytes / 1024).toFixed(0)} KB`);
}
await fs.writeFile(GEN, JSON.stringify(manifest));
console.log(`videos: ${Object.keys(manifest).length} ready`);
