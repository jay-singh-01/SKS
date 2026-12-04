// "Find your saree": three questions, scored entirely on the device.
import type { Occasion } from "./collections";

export const occasions: { id: Occasion; label: string; hint: string }[] = [
  { id: "wedding", label: "A wedding", hint: "Yours, or someone you love" },
  { id: "festival", label: "A festival", hint: "Puja, Sankranti, Dasara…" },
  { id: "office", label: "Work", hint: "Graceful, all day long" },
  { id: "daily", label: "Every day", hint: "Comfort first" },
];

export const colourFamilies = [
  { id: "red", label: "Kumkum red", hex: "#B3122E" },
  { id: "maroon", label: "Maroon", hex: "#5A0F1E" },
  { id: "pink", label: "Rani pink", hex: "#C2185B" },
  { id: "orange", label: "Saffron", hex: "#E0661B" },
  { id: "yellow", label: "Turmeric", hex: "#E8A317" },
  { id: "gold", label: "Gold", hex: "#C9A44C" },
  { id: "green", label: "Parrot green", hex: "#3E8E41" },
  { id: "teal", label: "Peacock", hex: "#0F5E7A" },
  { id: "blue", label: "Royal blue", hex: "#1E3A8A" },
  { id: "purple", label: "Purple", hex: "#5B2A86" },
  { id: "ivory", label: "Ivory", hex: "#EFE6D2" },
  { id: "black", label: "Black", hex: "#1A1412" },
] as const;
export type ColourId = (typeof colourFamilies)[number]["id"];

export const budgets = [
  { id: "b1", label: "Under ₹2,000" },
  { id: "b2", label: "₹2,000 – 5,000" },
  { id: "b3", label: "₹5,000 – 15,000" },
  { id: "b4", label: "₹15,000 and above" },
] as const;
export type BudgetId = (typeof budgets)[number]["id"];

// Which weaves typically suit each budget band. A guide only; prices vary by piece.
const budgetWeaves: Record<BudgetId, string[]> = {
  b1: ["cotton", "jaipuri-prints", "fancy-designer", "dress-materials", "readymades", "mangalagiri"],
  b2: ["fancy-designer", "pochampally-ikat", "mangalagiri", "venkatagiri", "chanderi", "ilkal", "gadwal", "lehengas"],
  b3: ["dharmavaram", "gadwal", "uppada", "banarasi", "mysore-silk", "pochampally-ikat", "fancy-designer", "lehengas"],
  b4: ["kanchipuram-pattu", "dharmavaram", "banarasi", "paithani", "bridal", "mysore-silk", "uppada"],
};

export function suggest(
  answers: { occasion: Occasion; colour: ColourId; budget: BudgetId },
  all: { slug: string; occasions: Occasion[]; colours: string[] }[],
  colourOf: (hex: string) => string,
) {
  const scored = all.map((c) => {
    let score = 0;
    if (c.occasions.includes(answers.occasion)) score += 3;
    if (budgetWeaves[answers.budget].includes(c.slug)) score += 2;
    if (c.colours.some((hex) => colourOf(hex) === answers.colour)) score += 1;
    return { slug: c.slug, score };
  });
  return scored.sort((a, b) => b.score - a.score).slice(0, 3).map((s) => s.slug);
}
