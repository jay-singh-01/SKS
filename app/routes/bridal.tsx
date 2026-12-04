import { Link } from "react-router";
import { collections } from "@content/collections";
import { site } from "@content/site";
import { BridalTrunk } from "~/scenes/BridalTrunk";
import { Picture } from "~/components/Picture";
import { ItemCard } from "~/components/ItemCard";
import { catalogue, coverFor } from "~/lib/images";
import { breadcrumbs, jsonLd, seo } from "~/lib/seo";
import type { Route } from "./+types/bridal";

export const meta: Route.MetaFunction = () => [
  ...seo({ title: `Bridal silks · ${site.brandName}`, description: "Muhurtham pattu, Kanchipuram, Dharmavaram and Banarasi bridal silks, reception sarees and lehengas. Plan a bridal visit to your nearest Shobha store.", path: "/bridal", image: "/og/collection-bridal.jpg" }),
  jsonLd(breadcrumbs([["Bridal", "/bridal"]])),
];

const BRIDAL_WEAVES = ["kanchipuram-pattu", "dharmavaram", "banarasi", "paithani", "lehengas", "fancy-designer"];

export default function Bridal() {
  const weaves = BRIDAL_WEAVES.map((s) => collections.find((c) => c.slug === s)!).filter(Boolean);
  const picks = catalogue.filter((i) => ["bridal", "banarasi", "kanchipuram-pattu", "dharmavaram", "mysore-silk"].includes(i.weave)).slice(0, 8);
  return (
    <>
      <div className="pt-12">
        <BridalTrunk standalone />
      </div>
      <section className="px-5 py-16" aria-labelledby="bridal-weaves">
        <p className="kicker">For every ritual</p>
        <h2 id="bridal-weaves" className="display mt-2 text-4xl">Bridal weaves</h2>
        <ul className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-3">
          {weaves.map((c) => (
            <li key={c.slug} className="reveal">
              <Link to={`/collections/${c.slug}`}>
                <Picture id={coverFor(c)} sizes="50vw" className="aspect-[3/4] rounded-2xl" fallbackColours={c.colours} />
                <p className="display mt-2 text-xl">{c.name}</p>
              </Link>
            </li>
          ))}
        </ul>
      </section>
      {picks.length > 0 && (
        <section className="px-5 pb-16" aria-labelledby="bridal-picks">
          <h2 id="bridal-picks" className="display text-4xl">Silks worth the trip</h2>
          <ul className="mt-6 grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-4">
            {picks.map((i, k) => (
              <li key={i.id}>
                <ItemCard item={i} hint={k === 0} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
