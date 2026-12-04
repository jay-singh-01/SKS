import { site } from "@content/site";
import { stores } from "@content/stores";
import { imageMeta } from "~/lib/images";
import { jsonLd, seo, SITE_URL } from "~/lib/seo";
import { Hero } from "~/scenes/Hero";
import { StoriesRail } from "~/scenes/StoriesRail";
import { ThreadMap } from "~/scenes/ThreadMap";
import { Loom } from "~/scenes/Loom";
import { Reels } from "~/scenes/Reels";
import { Play } from "~/scenes/Play";
import { BridalTrunk } from "~/scenes/BridalTrunk";
import { FindYourSaree } from "~/scenes/FindYourSaree";
import { FestivalEdit, Knot, VisitCTA, ZariThread } from "~/scenes/Finale";
import { TempleBorder } from "~/components/Ornaments";
import type { Route } from "./+types/home";

export const meta: Route.MetaFunction = () => [
  ...seo({
    title: `${site.brandName} · Silk, Pattu & Bridal Sarees in Raichur, Adoni, Kurnool, Nandyal & Anantapur`,
    description: "Five showrooms, one family of silk. Kanchipuram pattu, Dharmavaram, Banarasi, bridal and designer sarees. Find your nearest Shobha store and come feel the silk.",
    path: "/",
  }),
  jsonLd({
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${SITE_URL}/#org`,
    name: site.brandName,
    url: `${SITE_URL}/`,
    logo: `${SITE_URL}/icons/icon-512.png`,
    department: stores.map((s) => ({ "@id": `${SITE_URL}/stores/${s.id}#store` })),
  }),
];

export const links: Route.LinksFunction = () => {
  const m = imageMeta("hero");
  if (!m) return [];
  return [
    {
      rel: "preload",
      as: "image",
      type: "image/avif",
      imageSrcSet: m.widths.map((w) => `/img/hero-${w}.avif ${w}w`).join(", "),
      imageSizes: "100vw",
      fetchPriority: "high",
    },
  ];
};

export default function Home() {
  return (
    <div className="relative">
      <ZariThread />
      <Hero />
      <StoriesRail />
      <TempleBorder className="bg-ink" />
      <ThreadMap />
      <Loom />
      <Reels />
      <Play />
      <BridalTrunk />
      <FindYourSaree />
      <FestivalEdit />
      <VisitCTA />
      <Knot />
    </div>
  );
}
