// The opening of every inner page: the silk-box lid (rani lacquer), a huge title whose italic words are foil-stamped,
// an optional script supergraphic, and a zari ribbon of the five towns along the bottom edge.
// `kicker` names the page for callers but is not shown: the title carries it.
import type { ReactNode } from "react";
import { Supergraphic, type WordKey } from "./Supergraphic";
import { Kolam } from "./Ornaments";
import { stores } from "@content/stores";
import { ZariRibbon } from "~/scenes/Hero";

export function PageHead({ title, intro, word, children }: { kicker?: string; title: ReactNode; intro?: ReactNode; word?: WordKey; children?: ReactNode }) {
  return (
    <header className="page-head relative overflow-hidden px-5 pb-[4.5rem] pt-28 lg:px-16">
      <div className="lacquer pointer-events-none absolute inset-0" aria-hidden="true" />
      {word ? (
        <div className="pointer-events-none absolute -right-6 top-16 h-40 text-zari/[0.12]" aria-hidden="true">
          <Supergraphic word={word} className="h-full" />
        </div>
      ) : (
        <Kolam className="pointer-events-none absolute -right-10 top-16 h-48 w-48 text-zari/20" draw size={5} />
      )}
      <h1 className="display relative text-[clamp(3rem,15vw,6rem)]">
        <span className="-mb-[0.1em] block overflow-hidden pb-[0.16em]">
          <span className="hero-line block [--base:0.05s] [--d:0]">{title}</span>
        </span>
      </h1>
      {intro && <div className="hero-fade relative mt-4 max-w-xl text-ivory/80 [--base:0s] [--d:3]">{intro}</div>}
      {children}
      <ZariRibbon reverse words={stores.map((s) => s.town)} className="absolute inset-x-0 bottom-0" />
    </header>
  );
}
