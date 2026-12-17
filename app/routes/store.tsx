import { useEffect, useState } from "react";
import { Link } from "react-router";
import { storeById, stores } from "@content/stores";
import { collections } from "@content/collections";
import { site } from "@content/site";
import { StoreArt } from "~/components/StoreArt";
import { OpenBadge, StoreActions } from "~/components/StoreActions";
import { Supergraphic } from "~/components/Supergraphic";
import { Picture } from "~/components/Picture";
import { TempleBorder } from "~/components/Ornaments";
import { IconArrow, IconPin } from "~/components/Icons";
import { coverFor } from "~/lib/images";
import { hoursTable, istNow } from "~/lib/hours";
import { displayPhone, mapsPlaceUrl } from "~/lib/links";
import { breadcrumbs, jsonLd, seo, storeLd } from "~/lib/seo";
import { t } from "~/lib/i18n";
import { NotFound } from "./not-found";
import type { Route } from "./+types/store";

export const meta: Route.MetaFunction = ({ params }) => {
  const s = storeById(params.town);
  if (!s) return [{ title: "Store not found" }];
  const local = s.carries.slice(0, 3).map((c) => collections.find((x) => x.slug === c)?.name).filter(Boolean).join(", ");
  return [
    ...seo({
      title: `${site.brandName}, ${s.town}${s.signageName.toLowerCase() !== site.brandName.toLowerCase() ? ` · ${s.signageName}` : ""}${s.id === "nandyal" ? " on Byrmal Street" : ""}`,
      description: `${s.signageName}, ${s.address}. ${local ? `${local} and more. ` : ""}Directions, hours and contact for our ${s.town} showroom.`,
      path: `/stores/${s.id}`,
      image: `/og/store-${s.id}.jpg`,
    }),
    jsonLd(storeLd(s)),
    jsonLd(breadcrumbs([["Stores", "/stores"], [s.town, `/stores/${s.id}`]])),
  ];
};

export default function StorePage({ params }: Route.ComponentProps) {
  const s = storeById(params.town);
  const [today, setToday] = useState(-1);
  useEffect(() => setToday(istNow().day), []);
  if (!s) return <NotFound />;
  const hours = hoursTable(s);
  const carried = s.carries.map((c) => collections.find((x) => x.slug === c)).filter((c) => !!c);
  const others = stores.filter((x) => x.id !== s.id);
  return (
    <>
      <header className="relative">
        <StoreArt store={s} priority className="h-[72svh] min-h-[460px] w-full" />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgb(34_5_27/0.4),transparent_30%,rgb(34_5_27/0.95))]" />
        <div className="absolute inset-x-0 bottom-0 px-5 pb-8">
          <p className="kicker">{s.state}</p>
          <h1 className="display mt-2 text-[clamp(3.6rem,18vw,9rem)]">
            <span className="block overflow-hidden"><span className="hero-line block [--base:0.05s] [--d:0]">{s.town}</span></span>
          </h1>
          <p className="text-ivory/85">{s.signageName}</p>
          <OpenBadge store={s} className="mt-2" />
        </div>
      </header>

      <section className="px-5 pt-8">
        <div className="flex items-center gap-4">
          <Supergraphic word={s.greeting.script === "kn" ? "swagataKn" : "swagatamTe"} className="h-14 text-zari" title />
          <p className="text-sm text-ivory-dim">{s.greeting.meaning}! Come in, sit down, and let us unfold some silk for you.</p>
        </div>
        <div className="mt-6">
          <StoreActions store={s} />
        </div>
      </section>

      <section className="mt-10 grid gap-8 px-5 md:grid-cols-2" aria-label="Address and hours">
        <div>
          <h2 className="kicker">Find us</h2>
          <p className="mt-3 flex gap-3 text-lg leading-relaxed">
            <IconPin className="mt-1 shrink-0 text-zari" /> {s.address}
          </p>
          <p className="mt-3 text-ivory-dim">Landmark: {s.landmark}</p>
          <p className="mt-2 text-ivory-dim">Getting here: {s.parking}</p>
          {s.phone && (
            <p className="mt-3">
              <a href={`tel:${s.phone}`} className="text-lg underline decoration-zari/50 underline-offset-4">{displayPhone(s.phone)}</a>
            </p>
          )}
          <a href={mapsPlaceUrl(s)} target="_blank" rel="noopener" className="btn btn-ghost mt-5">
            Photos & reviews on Google Maps <IconArrow size={16} />
          </a>
        </div>
        <div>
          <h2 className="kicker">{t.store.hours}</h2>
          {hours ? (
            <table className="mt-3 w-full text-left">
              <tbody>
                {hours.map((h, i) => (
                  <tr key={h.day} className={`border-b border-ivory/10 ${i === today ? "text-zari-text" : ""}`}>
                    <th scope="row" className="py-2.5 font-normal">{h.day}{i === today && " · today"}</th>
                    <td className="py-2.5 text-right tabular-nums">{h.text}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="mt-3 text-ivory-dim">{t.store.unknownHours}</p>
          )}
          {s.festivalNote && <p className="mt-3 text-sm text-ivory-dim">{s.festivalNote}</p>}
        </div>
      </section>

      <TempleBorder className="mt-14" />
      <section className="px-5 pt-10" aria-labelledby="in-store">
        <p className="kicker">In this store</p>
        <h2 id="in-store" className="display mt-2 text-4xl">What you'll find in {s.town}</h2>
        {carried.length ? (
          <ul className="rail mt-6 flex gap-3 overflow-x-auto pb-2 [scroll-snap-type:x_mandatory]">
            {carried.map((c) => (
              <li key={c.slug} className="w-[46vw] max-w-[220px] shrink-0 [scroll-snap-align:start]">
                <Link to={`/collections/${c.slug}`}>
                  <Picture id={coverFor(c)} sizes="46vw" className="aspect-[3/4] rounded-2xl" fallbackColours={c.colours} />
                  <p className="display mt-2 text-xl leading-tight">{c.name}</p>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 text-ivory-dim">{t.store.askNearest}</p>
        )}
        <p className="mt-4 text-sm text-ivory-dim">Ranges change with the season. Ask the store about anything you see on this site.</p>
      </section>

      <section className="px-5 pb-16 pt-14" aria-labelledby="others">
        <h2 id="others" className="kicker">Our other showrooms</h2>
        <ul className="mt-4 divide-y divide-ivory/10">
          {others.map((o) => (
            <li key={o.id}>
              <Link to={`/stores/${o.id}`} className="flex min-h-14 items-center justify-between py-3">
                <span className="display text-2xl">{o.town}</span>
                <IconArrow className="text-zari" />
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
