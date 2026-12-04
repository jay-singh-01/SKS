// Decorative Telugu/Kannada words, pre-shaped with HarfBuzz into SVG files at build time
// (scripts/supergraphics.mjs → public/sg/<word>.svg). Painted through a CSS mask in currentColor:
// no font download and no JavaScript payload. Marked for native-speaker review in docs/DECISIONS.md.
import words from "~/generated/supergraphics.json";

type Word = { text: string; script: "te" | "kn"; w: number; h: number };
export type WordKey = keyof typeof words;

export function Supergraphic({ word, className = "", title }: { word: WordKey; className?: string; title?: boolean; variant?: "fill" }) {
  const w = (words as Record<string, Word>)[word];
  if (!w) return null;
  const mask = `url(/sg/${word}.svg) center / contain no-repeat`;
  return (
    <span
      className={`supergraphic inline-block bg-current ${className}`}
      style={{ aspectRatio: `${w.w} / ${w.h}`, mask, WebkitMask: mask }}
      role={title ? "img" : undefined}
      aria-label={title ? w.text : undefined}
      aria-hidden={title ? undefined : true}
      lang={w.script}
    />
  );
}

export const wordText = (word: WordKey) => (words as Record<string, Word>)[word]?.text ?? "";
