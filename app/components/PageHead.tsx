// The opening of every inner page: kicker, huge editorial title and an optional script supergraphic.
import type { ReactNode } from "react";
import { Supergraphic, type WordKey } from "./Supergraphic";
import { Kolam } from "./Ornaments";

export function PageHead({ kicker, title, intro, word, children }: { kicker: string; title: ReactNode; intro?: ReactNode; word?: WordKey; children?: ReactNode }) {
  return (
    <header className="relative overflow-hidden px-5 pb-10 pt-28">
      {word ? (
        <div className="pointer-events-none absolute -right-6 top-16 h-40 text-zari/[0.12]" aria-hidden="true">
          <Supergraphic word={word} className="h-full" />
        </div>
      ) : (
        <Kolam className="pointer-events-none absolute -right-10 top-16 h-48 w-48 text-zari/20" draw size={5} />
      )}
      <p className="kicker hero-fade relative [--base:0s] [--d:0]">{kicker}</p>
      <h1 className="display relative mt-3 text-[clamp(3rem,15vw,7.5rem)]">
        <span className="-mb-[0.1em] block overflow-hidden pb-[0.16em]">
          <span className="hero-line block [--base:0.05s] [--d:0]">{title}</span>
        </span>
      </h1>
      {intro && <div className="hero-fade relative mt-4 max-w-xl text-ivory/80 [--base:0s] [--d:3]">{intro}</div>}
      {children}
    </header>
  );
}
