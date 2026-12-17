import { Suspense, type ReactNode } from "react";
import { site } from "@content/site";
import { stores } from "@content/stores";
import { imageMeta } from "~/lib/images";
import { jsonLd, seo, SITE_URL } from "~/lib/seo";
import { Hero, ZariRibbon } from "~/scenes/Hero";
import { StoriesRail } from "~/scenes/StoriesRail";
import { ZariThread } from "~/scenes/Finale";
import { lazyScene } from "~/lib/lazyScene";
import type { Route } from "./+types/home";

// Below-the-fold scenes: prerendered in full (entry.server waits for every lazy scene), hydrated in the
// browser only when they come within a screen of view.
const ThreadMap = lazyScene("h-map", () => import("~/scenes/ThreadMap").then((m) => m.ThreadMap));
const Loom = lazyScene("h-loom", () => import("~/scenes/Loom").then((m) => m.Loom));
const Reels = lazyScene("h-reels", () => import("~/scenes/Reels").then((m) => m.Reels));
const Play = lazyScene("h-play", () => import("~/scenes/Play").then((m) => m.Play));
const BridalTrunk = lazyScene("h-bridal", () => import("~/scenes/BridalTrunk").then((m) => m.BridalTrunk));
const FindYourSaree = lazyScene("h-find", () => import("~/scenes/FindYourSaree").then((m) => m.FindYourSaree));
const FestivalEdit = lazyScene("h-fest", () => import("~/scenes/Finale").then((m) => m.FestivalEdit));
const VisitCTA = lazyScene("h-visit", () => import("~/scenes/Finale").then((m) => m.VisitCTA));
const Knot = lazyScene("h-knot", () => import("~/scenes/Finale").then((m) => m.Knot));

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
      <Scene><StoriesRail /></Scene>
      <ZariRibbon reverse className="relative" words={stores.map((s) => s.town)} />
      <Scene id="h-map"><ThreadMap /></Scene>
      <Scene id="h-loom"><Loom /></Scene>
      <Scene id="h-reels"><Reels /></Scene>
      <Scene id="h-play"><Play /></Scene>
      <ZariRibbon className="relative" words={["Pattu", "Zari", "Korvai", "Pallu", "Kuttu", "Butta", "Temple border"]} />
      <Scene id="h-bridal"><BridalTrunk /></Scene>
      <Scene id="h-find"><FindYourSaree /></Scene>
      <Scene id="h-fest"><FestivalEdit /></Scene>
      <Scene id="h-visit"><VisitCTA /></Scene>
      <Scene id="h-knot"><Knot /></Scene>
    </div>
  );
}

// Each scene is its own Suspense boundary inside a stable anchor element: React hydrates them separately,
// and lazy scenes keep their prerendered HTML until they are needed.
function Scene({ id, children }: { id?: string; children: ReactNode }) {
  return (
    <div id={id}>
      <Suspense fallback={null}>{children}</Suspense>
    </div>
  );
}
