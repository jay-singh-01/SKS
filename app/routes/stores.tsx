import { Link } from "react-router";
import { stores } from "@content/stores";
import { site } from "@content/site";
import { PageHead } from "~/components/PageHead";
import { StoreArt } from "~/components/StoreArt";
import { OpenBadge, StoreActions } from "~/components/StoreActions";
import { Supergraphic } from "~/components/Supergraphic";
import { IconArrow, IconCompass } from "~/components/Icons";
import { openPicker } from "~/components/Sheets";
import { useLocation } from "~/lib/state";
import { breadcrumbs, jsonLd, seo } from "~/lib/seo";
import type { Route } from "./+types/stores";

export const meta: Route.MetaFunction = () => [
  ...seo({ title: `Our five showrooms · ${site.brandName}`, description: "Shobha Sarees in Raichur, Adoni, Kurnool, Nandyal and Anantapur: addresses, hours, directions and phone numbers.", path: "/stores" }),
  jsonLd(breadcrumbs([["Stores", "/stores"]])),
];

export default function Stores() {
  const { ordered } = useLocation();
  const list = ordered ?? stores;
  return (
    <>
      <PageHead kicker="Five showrooms" title={<>Find your <em className="text-zari-text">Shobha</em></>} intro="One family of silk, in five towns across Karnataka and Andhra Pradesh.">
        <button className="btn btn-gold hero-fade relative mt-6 [--base:0s] [--d:4]" onClick={openPicker}>
          <IconCompass size={18} /> Nearest to me
        </button>
      </PageHead>
      <ul className="mt-10 grid gap-10 px-5 pb-20 md:grid-cols-2">
        {list.map((s, i) => (
          <li key={s.id} className="reveal">
            <Link to={`/stores/${s.id}`} className="group block">
              <div className="relative">
                <StoreArt store={s} className="aspect-[4/3] rounded-[24px]" />
                <span className="display absolute -top-5 left-4 text-6xl text-zari-text drop-shadow">{String(i + 1).padStart(2, "0")}</span>
              </div>
              <div className="mt-4 flex items-end justify-between gap-4">
                <div>
                  <h2 className="display text-5xl">{s.town}</h2>
                  <p className="text-sm text-ivory-dim">
                    {s.signageName}
                    {"km" in s && ` · ${(s as { km: number }).km.toFixed(0)} km`}
                  </p>
                  <OpenBadge store={s} className="mt-1 text-ivory/90" />
                </div>
                <Supergraphic word={s.scriptName} className="h-10 shrink-0 text-zari/50" />
              </div>
            </Link>
            <p className="mt-3 text-sm text-ivory-dim">{s.address}</p>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <StoreActions store={s} compact />
              <Link to={`/stores/${s.id}`} className="btn btn-ghost min-h-11 px-4 text-sm">
                Visit page <IconArrow size={16} />
              </Link>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
