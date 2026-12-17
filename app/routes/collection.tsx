import { useState, ViewTransition } from "react";
import { Link } from "react-router";
import { collectionBySlug, collections } from "@content/collections";
import { colourFamilies } from "@content/quiz";
import { stores } from "@content/stores";
import { site } from "@content/site";
import { Picture } from "~/components/Picture";
import { ItemCard } from "~/components/ItemCard";
import { TempleBorder } from "~/components/Ornaments";
import { AskButton } from "~/components/StoreActions";
import { IconArrow } from "~/components/Icons";
import { coverFor, itemsForWeave } from "~/lib/images";
import { breadcrumbs, jsonLd, seo } from "~/lib/seo";
import { t } from "~/lib/i18n";
import { NotFound } from "./not-found";
import type { Route } from "./+types/collection";

export const meta: Route.MetaFunction = ({ params }) => {
  const c = collectionBySlug(params.slug);
  if (!c) return [{ title: "Not found" }];
  return [
    ...seo({ title: `${!/sarees?$|lehenga|dress|readymade|kids|wear$|bridal/i.test(c.name) ? `${c.name} sarees` : c.name} · ${site.brandName}`, description: `${c.story.origin} See ${c.name} pieces and ask about them at your nearest Shobha store.`, path: `/collections/${c.slug}`, image: `/og/collection-${c.slug}.jpg` }),
    jsonLd(breadcrumbs([["Collections", "/collections"], [c.name, `/collections/${c.slug}`]])),
  ];
};

export default function CollectionPage({ params }: Route.ComponentProps) {
  const c = collectionBySlug(params.slug);
  const [colour, setColour] = useState<string | null>(null);
  if (!c) return <NotFound />;
  const items = itemsForWeave(c.slug);
  const shown = colour ? items.filter((i) => i.colours.includes(colour)) : items;
  const famIds = new Set(items.flatMap((i) => i.colours));
  const fams = colourFamilies.filter((f) => famIds.has(f.id));
  const stocking = stores.filter((s) => s.carries.includes(c.slug));
  const idx = collections.findIndex((x) => x.slug === c.slug);
  const next = collections[(idx + 1) % collections.length];
  const story: [string, string][] = [
    ["Origin", c.story.origin],
    ["The fabric", c.story.fabric],
    ["Border & zari", c.story.border],
    ["How to recognise it", c.story.recognise],
    ["Caring for it", c.story.care],
  ];

  return (
    <>
      <header className="relative">
        <ViewTransition name={`weave-${c.slug}`}>
          <Picture id={coverFor(c)} priority sizes="100vw" className="h-[78svh] min-h-[480px] w-full" fallbackColours={c.colours} />
        </ViewTransition>
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgb(34_5_27/0.45),transparent_30%,rgb(34_5_27/0.96))]" />
        <div className="absolute inset-x-0 bottom-0 px-5 pb-8">
          <p className="kicker">{c.region}</p>
          {c.script && <p className="mt-1 text-xl text-zari-text">{c.script}</p>}
          <h1 className="display mt-1 text-[clamp(2.6rem,11.5vw,8rem)] [overflow-wrap:anywhere]">
            <span className="-mb-[0.1em] block overflow-hidden pb-[0.16em]"><span className="hero-line block [--base:0.1s] [--d:0]">{c.name}</span></span>
          </h1>
          <div className="mt-3 flex gap-1.5" aria-hidden="true">
            {c.colours.map((col) => (
              <span key={col} className="h-4 w-10 rounded-full ring-1 ring-ivory/40" style={{ background: col }} />
            ))}
          </div>
        </div>
      </header>

      <section className="px-5 pt-10" aria-label={`The story of ${c.name}`}>
        <dl className="grid gap-6 md:grid-cols-2">
          {story.map(([k, v], i) => (
            <div key={k} className={`reveal ${i === 0 ? "md:col-span-2" : ""}`}>
              <dt className="kicker">{k}</dt>
              <dd className={`mt-2 ${i === 0 ? "display text-[1.7rem] leading-snug" : "text-ivory/85"}`}>{v}</dd>
            </div>
          ))}
        </dl>
        {c.gi && (
          <p className="mt-6 rounded-2xl border border-zari/30 p-4 text-sm text-ivory-dim">
            {c.name} is a protected Geographical Indication. Genuine pieces come from its home region; ask us to show you how to tell them apart from lookalikes.
          </p>
        )}
        <div className="mt-6 flex flex-wrap gap-2">
          {stocking.length ? stocking.map((s) => <Link key={s.id} to={`/stores/${s.id}`} className="chip">{s.town}</Link>) : <span className="chip">{t.store.askNearest}</span>}
        </div>
      </section>

      <TempleBorder className="mt-12" />

      <section className="px-5 pb-10 pt-10" aria-labelledby="gallery">
        <h2 id="gallery" className="display text-4xl">From the brands we carry</h2>
        {items.length ? (
          <>
            {fams.length > 1 && (
              <div className="rail mt-4 flex gap-2 overflow-x-auto pb-1">
                <button className={`chip shrink-0 ${!colour ? "!bg-zari !text-ink" : ""}`} onClick={() => setColour(null)} aria-pressed={!colour}>All</button>
                {fams.map((f) => (
                  <button key={f.id} className={`chip shrink-0 ${colour === f.id ? "!bg-zari !text-ink" : ""}`} onClick={() => setColour(f.id)} aria-pressed={colour === f.id}>
                    <span className="h-3 w-3 rounded-full" style={{ background: f.hex }} /> {f.label}
                  </button>
                ))}
              </div>
            )}
            <ul className="mt-6 grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-4">
              {shown.map((i, k) => (
                <li key={i.id} className={k % 5 === 0 ? "translate-y-0" : ""}>
                  <ItemCard item={i} hint={k === 0} />
                </li>
              ))}
            </ul>
          </>
        ) : (
          <div className="mt-6 rounded-3xl border border-zari/30 p-6">
            <p className="text-ivory/85">Our {c.name} pieces are best seen in person. Ask your nearest store what's in this week.</p>
            <AskButton text={`Namaste! Do you have ${c.name} sarees in stock this week?`} className="mt-4" />
          </div>
        )}
      </section>

      <Link to={`/collections/${next.slug}`} className="group relative mx-5 mb-16 block overflow-hidden rounded-[28px]">
        <Picture id={coverFor(next)} sizes="100vw" className="aspect-[16/10]" fallbackColours={next.colours} />
        <div className="absolute inset-0 bg-ink/55" />
        <div className="absolute inset-0 flex items-center justify-between p-6">
          <div>
            <p className="kicker">Next weave</p>
            <p className="display text-4xl">{next.name}</p>
          </div>
          <IconArrow size={32} className="text-zari" />
        </div>
      </Link>
    </>
  );
}
