// Same colour-family mapping as scripts/lib/catalogue-rules.mjs, for hex colours in the browser.
export function colourOfHex(hex: string) {
  const n = parseInt(hex.replace("#", ""), 16);
  const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2 / 255;
  const s = max === min ? 0 : (max - min) / (255 - Math.abs(max + min - 255));
  let h = 0;
  if (max !== min) {
    if (max === r) h = ((g - b) / (max - min)) % 6;
    else if (max === g) h = (b - r) / (max - min) + 2;
    else h = (r - g) / (max - min) + 4;
    h = (h * 60 + 360) % 360;
  }
  if (l > 0.82 && s < 0.35) return "ivory";
  if (l < 0.14) return "black";
  if (s < 0.18) return l > 0.5 ? "ivory" : "black";
  if (h < 12 || h >= 345) return l < 0.32 ? "maroon" : "red";
  if (h < 38) return l < 0.35 ? "maroon" : "orange";
  if (h < 58) return s < 0.55 ? "gold" : "yellow";
  if (h < 160) return "green";
  if (h < 200) return "teal";
  if (h < 255) return "blue";
  if (h < 300) return "purple";
  return "pink";
}
