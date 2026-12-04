// Heuristics used by the catalogue import. The owner can correct any row in content/catalogue.csv
// and set locked=yes so the import never changes it again.

export const slugify = (s) =>
  s.toLowerCase().normalize("NFKD").replace(/[^\w\s-]/g, "").trim().replace(/[\s_]+/g, "-").replace(/-+/g, "-");

const WEAVE_WORDS = [
  ["kanchipuram-pattu", /kanchi|kanjeev|kanjiv/i],
  ["dharmavaram", /dharmavaram/i],
  ["gadwal", /gadwal/i],
  ["banarasi", /banaras|benaras|varanasi/i],
  ["pochampally-ikat", /pochampa|ikat|ikkat/i],
  ["uppada", /uppada/i],
  ["mangalagiri", /mangalagiri/i],
  ["venkatagiri", /venkatagiri/i],
  ["ilkal", /ilkal/i],
  ["mysore-silk", /mysore/i],
  ["paithani", /paithani/i],
  ["chanderi", /chanderi/i],
  ["bridal", /bridal|wedding/i],
  ["lehengas", /lehenga|ghagra|ghaghara/i],
  ["jaipuri-prints", /jaipur|bandhani|block print/i],
  ["cotton", /cotton|khadi|linen/i],
  ["fancy-designer", /georgette|chiffon|crepe|net|designer|fancy|kundan|moti|embroider/i],
];

export function guessWeave(text, supplier) {
  for (const [weave, re] of WEAVE_WORDS) if (re.test(text)) {
    // Only KSIC may carry the protected "Mysore silk" name.
    if (weave === "mysore-silk" && supplier.id !== "ksic") continue;
    return weave;
  }
  return supplier.defaultWeave ?? "fancy-designer";
}

// Maps an RGB colour to the colour families used by the colour dial.
export function colourFamily({ r, g, b }) {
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
