// Draws a 1080×1920 "My trunk" card on a canvas (WhatsApp Status size): a collage of saved sarees,
// the monogram, the nearest store and a QR code back to the shared shortlist. Loaded only when used.
import qrcode from "qrcode-generator";
import { imageMeta } from "./images";
import { ARCH_PATH, S_PATH } from "~/components/Monogram";

const W = 1080, H = 1920;

function loadImg(src: string) {
  return new Promise<HTMLImageElement | null>((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function cover(ctx: CanvasRenderingContext2D, img: HTMLImageElement, x: number, y: number, w: number, h: number, r: number) {
  const s = Math.max(w / img.width, h / img.height);
  const sw = w / s, sh = h / s;
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.clip();
  ctx.drawImage(img, (img.width - sw) / 2, (img.height - sh) * 0.25, sw, sh, x, y, w, h);
  ctx.restore();
  ctx.strokeStyle = "rgba(201,164,76,.6)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.stroke();
}

export async function drawTrunkCard(ids: string[], url: string, storeLine: string): Promise<Blob | null> {
  await Promise.all([
    document.fonts.load('400 120px "Bodoni Moda Variable"'),
    document.fonts.load('italic 400 120px "Bodoni Moda Variable"'),
    document.fonts.load('500 40px "Anek Latin Variable"'),
    document.fonts.load('600 60px "Anek Telugu Variable"', "స్వాగతం"),
  ]).catch(() => {});
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;

  // Ink background with a kumkum glow and Kanchi checks
  ctx.fillStyle = "#22051b";
  ctx.fillRect(0, 0, W, H);
  const g = ctx.createRadialGradient(W * 0.8, 120, 50, W * 0.8, 120, 1100);
  g.addColorStop(0, "rgba(179,18,46,.55)");
  g.addColorStop(1, "rgba(179,18,46,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = "rgba(201,164,76,.08)";
  ctx.lineWidth = 1;
  for (let i = 0; i < W; i += 36) (ctx.beginPath(), ctx.moveTo(i, 0), ctx.lineTo(i, H), ctx.stroke());
  for (let j = 0; j < H; j += 36) (ctx.beginPath(), ctx.moveTo(0, j), ctx.lineTo(W, j), ctx.stroke());

  // Zari frame with temple teeth
  ctx.strokeStyle = "#c9a44c";
  ctx.lineWidth = 4;
  ctx.strokeRect(36, 36, W - 72, H - 72);
  ctx.lineWidth = 1.5;
  ctx.strokeRect(52, 52, W - 104, H - 104);
  ctx.fillStyle = "#c9a44c";
  for (let x = 60; x < W - 60; x += 30) {
    ctx.beginPath();
    ctx.moveTo(x, H - 60);
    ctx.lineTo(x + 15, H - 82);
    ctx.lineTo(x + 30, H - 60);
    ctx.fill();
  }

  // Monogram
  ctx.save();
  ctx.translate(W / 2 - 60, 110);
  ctx.scale(1.2, 1.2);
  ctx.strokeStyle = "#c9a44c";
  ctx.lineCap = "round";
  ctx.lineWidth = 4;
  ctx.stroke(new Path2D(ARCH_PATH));
  ctx.lineWidth = 5;
  ctx.stroke(new Path2D(S_PATH));
  ctx.restore();

  ctx.textAlign = "center";
  ctx.fillStyle = "#e2c47a";
  ctx.font = '500 30px "Anek Latin Variable", sans-serif';
  ctx.letterSpacing = "10px";
  ctx.fillText("SHOBHA SAREES", W / 2, 300);
  ctx.letterSpacing = "0px";
  ctx.fillStyle = "#fff1f4";
  ctx.font = 'italic 400 120px "Bodoni Moda Variable", serif';
  ctx.fillText("My trunk", W / 2, 440);

  // Collage of up to 6 sarees
  const list = ids.filter((id) => imageMeta(id)).slice(0, 6);
  const imgs = await Promise.all(list.map((id) => {
    const m = imageMeta(id)!;
    return loadImg(`/img/${id}-${m.widths.find((w) => w >= 768) ?? m.widths.at(-1)}.jpg`);
  }));
  const ok = imgs.filter((i): i is HTMLImageElement => !!i);
  const top = 500, area = 1020, gap = 20;
  if (ok.length === 1) cover(ctx, ok[0], 160, top, W - 320, area, 28);
  else if (ok.length > 1) {
    const cols = ok.length <= 2 ? 2 : 3;
    const rows = Math.ceil(ok.length / cols);
    const cw = (W - 120 - gap * (cols - 1)) / cols;
    const ch = (area - gap * (rows - 1)) / rows;
    ok.forEach((img, i) => cover(ctx, img, 60 + (i % cols) * (cw + gap), top + Math.floor(i / cols) * (ch + gap), cw, ch, 24));
  }

  // Footer: store line, greeting, QR
  ctx.textAlign = "left";
  ctx.fillStyle = "#fff1f4";
  ctx.font = '400 54px "Bodoni Moda Variable", serif';
  ctx.fillText(`${ids.length} ${ids.length === 1 ? "saree" : "sarees"} saved`, 90, 1640);
  ctx.fillStyle = "#d9cfba";
  ctx.font = '500 32px "Anek Latin Variable", sans-serif';
  ctx.fillText(storeLine, 90, 1700);
  ctx.fillStyle = "#e2c47a";
  ctx.font = '600 52px "Anek Telugu Variable", sans-serif';
  ctx.fillText("స్వాగతం", 90, 1785);

  const qr = qrcode(0, "M");
  qr.addData(url);
  qr.make();
  const n = qr.getModuleCount();
  const size = 230, cell = size / n, qx = W - 90 - size, qy = 1575;
  ctx.fillStyle = "#fff1f4";
  ctx.beginPath();
  ctx.roundRect(qx - 16, qy - 16, size + 32, size + 32, 18);
  ctx.fill();
  ctx.fillStyle = "#22051b";
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (qr.isDark(r, c)) ctx.fillRect(qx + c * cell, qy + r * cell, Math.ceil(cell), Math.ceil(cell));

  return new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.88));
}
