import { useState, useEffect, ViewTransition } from "react";
import { Link, useSearchParams } from "react-router";
import { collections, type Occasion } from "@content/collections";
import { colourFamilies } from "@content/quiz";
import { site } from "@content/site";
import { PageHead } from "~/components/PageHead";
import { Picture } from "~/components/Picture";
import { ItemCard } from "~/components/ItemCard";
import { BrandsRibbon } from "~/components/Footer";
import { catalogue, coverFor } from "~/lib/images";
import { breadcrumbs, jsonLd, seo } from "~/lib/seo";
import type { Route } from "./+types/collections";

export const meta: Route.MetaFunction = () => [
  ...seo({ title: `Collections · Kanchipuram, Dharmavaram, Banarasi & more · ${site.brandName}`, description: "Explore every weave we carry: Kanchipuram pattu, Dharmavaram, Gadwal, Banarasi, Pochampally ikat, Mysore silk, bridal, designer and cotton sarees.", path: "/collections" }),
  jsonLd(breadcrumbs([["Collections", "/collections"]])),
];

const OCCASIONS: (Occasion | "all")[] = ["all", "wedding", "festival", "office", "daily"];

export default function Collections() {
  const [params, setParams] = useSearchParams();
  const [occasion, setOccasion] = useState<Occasion | "all">("all");
  const colour = params.get("colour");
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);
  const list = collections.filter((c) => occasion === "all" || c.occasions.includes(occasion));
  const colourItems = hydrated && colour ? catalogue.filter((i) => i.colours.includes(colour)) : [];
  const fam = colourFamilies.find((f) => f.id === colour);

  return (
    <>
      <PageHead kicker={`${collections.length} weaves & edits`} title={<>The <em className="text-zari-text">collection</em></>} intro="From temple-town pattu to everyday cottons. Tap a swatch to read its story and see pieces from the brands we carry." word="pattu" />
      <div className="rail sticky top-16 z-20 flex gap-2 overflow-x-auto bg-ink/85 px-5 py-3 backdrop-blur">
        {OCCASIONS.map((o) => (
          <button key={o} onClick={() => setOccasion(o)} aria-pressed={occasion === o} className={`chip shrink-0 capitalize ${occasion === o ? "!border-zari !bg-zari !text-ink" : ""}`}>
            {o === "all" ? "All occasions" : o}
          </button>
        ))}
        {fam && (
          <button className="chip shrink-0 !border-ivory" onClick={() => setParams({})}>
            <span className="h-3 w-3 rounded-full" style={{ background: fam.hex }} /> {fam.label} ×
          </button>
        )}
      </div>

      {colourItems.length > 0 && (
        <section className="px-5 pt-8" aria-label={`${fam?.label} sarees`}>
          <h2 className="display text-3xl">{fam?.label} sarees</h2>
          <ul className="mt-4 grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-4">
            {colourItems.map((i, k) => (
              <li key={i.id}>
                <ItemCard item={i} hint={k === 0} />
              </li>
            ))}
          </ul>
        </section>
      )}

      <ul className="grid grid-cols-2 gap-x-3 gap-y-8 px-5 pb-16 pt-8 md:grid-cols-4">
        {list.map((c, i) => (
          <li key={c.slug} className={`reveal ${i % 3 === 0 ? "col-span-2 md:col-span-2" : ""}`}>
            <Link to={`/collections/${c.slug}`} className="group block">
              <div className="relative">
                <ViewTransition name={`weave-${c.slug}`}>
                  <Picture id={coverFor(c)} sizes={i % 3 === 0 ? "100vw" : "50vw"} className={`${i % 3 === 0 ? "aspect-[4/3]" : "aspect-[3/4]"} rounded-[22px]`} fallbackColours={c.colours} />
                </ViewTransition>
                <div className="absolute bottom-3 left-3 flex gap-1" aria-hidden="true">
                  {c.colours.map((col) => (
                    <span key={col} className="h-3 w-3 rounded-full ring-1 ring-ivory/50" style={{ background: col }} />
                  ))}
                </div>
              </div>
              {c.script && <p className="mt-2 text-sm text-zari-text">{c.script}</p>}
              <h2 className="display text-[1.7rem] leading-none">{c.name}</h2>
              <p className="mt-1 text-xs text-ivory-dim">{c.region}</p>
            </Link>
          </li>
        ))}
      </ul>
      <section className="pb-12">
        <p className="kicker px-5">Brands we carry</p>
        <BrandsRibbon className="mt-3" />
      </section>
    </>
  );
}
