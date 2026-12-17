import { Link } from "react-router";
import { site } from "@content/site";
import { lazy, Suspense } from "react";
const SwipeDeck = lazy(() => import("~/components/SwipeDeck").then((m) => ({ default: m.SwipeDeck })));
import { IconClose, IconTrunk } from "~/components/Icons";
import { useTrunk } from "~/lib/state";
import { seo } from "~/lib/seo";
import type { Route } from "./+types/discover";

export const handle = { bare: true };
export const meta: Route.MetaFunction = () => seo({ title: `Saree Swipe · ${site.brandName}`, description: "Swipe right on the sarees you love, then share your trunk with family and come see them in store.", path: "/discover" });

export default function Discover() {
  const trunk = useTrunk();
  return (
    <section className="relative flex min-h-[100svh] flex-col overflow-hidden px-4 pb-[calc(1.5rem+var(--safe-bottom))] pt-[max(1rem,env(safe-area-inset-top))]">
      <div className="checks pointer-events-none absolute inset-0 opacity-30" aria-hidden="true" />
      <div className="relative flex items-center justify-between">
        <Link to="/" className="grid h-11 w-11 place-items-center rounded-full border border-zari/40" aria-label="Close Saree Swipe">
          <IconClose />
        </Link>
        <h1 className="display text-2xl italic">Saree Swipe</h1>
        <Link to="/shortlist" className="relative grid h-11 w-11 place-items-center rounded-full border border-zari/40" aria-label={`My trunk, ${trunk.length} saved`}>
          <IconTrunk />
          {trunk.length > 0 && <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-zari px-1 text-[0.7rem] font-bold text-ink">{trunk.length}</span>}
        </Link>
      </div>
      <p className="relative mt-2 text-center text-xs text-ivory-dim">Swipe right to save · left to skip · tap WhatsApp to ask</p>
      <div className="relative mt-5 flex flex-1 flex-col justify-center">
        <Suspense fallback={<div className="mx-auto aspect-[3/4.3] w-full max-w-[420px] rounded-[28px] bg-ink-2" />}>
          <SwipeDeck />
        </Suspense>
      </div>
    </section>
  );
}
