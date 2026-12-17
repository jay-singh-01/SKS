import { useEffect, useState } from "react";
import { Link } from "react-router";
import { stores } from "@content/stores";
import { site } from "@content/site";
import { currentFestival } from "@content/festivals";
import { PageHead } from "~/components/PageHead";
import { OpenBadge, StoreActions } from "~/components/StoreActions";
import { BridalVisit } from "~/scenes/BridalTrunk";
import { IconCompass } from "~/components/Icons";
import { locate } from "~/lib/geo";
import { setLocation, useLocation } from "~/lib/state";
import { breadcrumbs, jsonLd, seo } from "~/lib/seo";
import { t } from "~/lib/i18n";
import type { Route } from "./+types/visit";

export const meta: Route.MetaFunction = () => [
  ...seo({ title: `Plan your visit · ${site.brandName}`, description: "Find the nearest Shobha Sarees showroom, with landmarks, parking tips and opening hours for Raichur, Adoni, Kurnool, Nandyal and Anantapur.", path: "/visit" }),
  jsonLd(breadcrumbs([["Plan your visit", "/visit"]])),
];

export default function Visit() {
  const { ordered } = useLocation();
  const [status, setStatus] = useState<"idle" | "busy" | "denied">("idle");
  const list = ordered ?? stores;
  const [festival, setFestival] = useState<ReturnType<typeof currentFestival>>(null);
  useEffect(() => setFestival(currentFestival()), []);
  return (
    <>
      <PageHead kicker="Plan your visit" title={<>Come <em className="text-zari-text">feel</em> the silk</>} intro="Your location never leaves your phone; we only use it to sort the stores by distance.">
        <button
          className="btn btn-gold hero-fade relative mt-6 [--base:0s] [--d:4]"
          disabled={status === "busy"}
          onClick={async () => {
            setStatus("busy");
            try {
              setLocation(await locate());
              setStatus("idle");
            } catch {
              setStatus("denied");
            }
          }}
        >
          <IconCompass size={18} /> {status === "busy" ? t.store.locating : t.store.nearest}
        </button>
        {status === "denied" && <p className="relative mt-2 text-sm text-ivory-dim">{t.store.locationDenied}</p>}
      </PageHead>
      {festival && <p className="mx-5 mb-6 rounded-2xl border border-zari/30 p-4 text-sm">It's {festival.name.replace(/ season$/i, "").replace(/^Wedding$/, "wedding")} season: weekends get busy, so weekday mornings are the calmest time to browse.</p>}
      <ol className="space-y-6 px-5 pb-12">
        {list.map((s, i) => (
          <li key={s.id} className="reveal rounded-3xl border border-ivory/10 bg-ink-2 p-5">
            <div className="flex items-baseline justify-between">
              <h2 className="display text-4xl">
                <span className="mr-3 text-lg text-zari-text">{String(i + 1).padStart(2, "0")}</span>
                <Link to={`/stores/${s.id}`}>{s.town}</Link>
              </h2>
              {"km" in s && <span className="text-sm text-zari-text">{(s as { km: number }).km.toFixed(0)} km</span>}
            </div>
            <p className="text-sm text-ivory-dim">{s.signageName}</p>
            <OpenBadge store={s} className="mt-2" />
            <dl className="mt-4 grid gap-3 text-sm">
              <div><dt className="kicker">Landmark</dt><dd className="mt-1 text-ivory/85">{s.landmark}</dd></div>
              <div><dt className="kicker">Getting here</dt><dd className="mt-1 text-ivory/85">{s.parking}</dd></div>
              {s.festivalNote && <div><dt className="kicker">Note</dt><dd className="mt-1 text-ivory/85">{s.festivalNote}</dd></div>}
            </dl>
            <div className="mt-5">
              <StoreActions store={s} compact />
            </div>
          </li>
        ))}
      </ol>
      <section className="px-5 pb-16">
        <BridalVisit />
      </section>
    </>
  );
}
