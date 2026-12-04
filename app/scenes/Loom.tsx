// S4 "The loom". Weave cards on a horizontal track that moves like a shuttle as you scroll (sticky stage,
// GSAP ScrollTrigger scrub). Cards skew with scroll velocity (clamped to 6°), warp threads shiver behind,
// colour swatches drift off each card. Tapping a card morphs it into the collection page (shared element).
// Tier C: a native horizontal rail with scroll-snap, no pinning.
import { useEffect, useRef, ViewTransition } from "react";
import { Link } from "react-router";
import { collections } from "@content/collections";
import { Picture } from "~/components/Picture";
import { coverFor } from "~/lib/images";
import { loadGsap } from "~/motion/gsap";
import { getTier } from "~/motion/tier";
import { scrub } from "~/motion/tokens";
import { IconArrow } from "~/components/Icons";

const LOOM = collections.filter((c) => coverFor(c)).slice(0, 12);

export function Loom() {
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLUListElement>(null);

  useEffect(() => {
    if (getTier() === "c") return;
    let ctx: { revert(): void } | undefined;
    let alive = true;
    loadGsap().then(({ gsap, ScrollTrigger }) => {
      if (!alive || !section.current || !track.current) return;
      ctx = gsap.context(() => {
        const el = track.current!;
        const stage = section.current!.querySelector<HTMLElement>(".loom-stage")!;
        const setV = gsap.quickTo(stage, "--v", { duration: 0.5, ease: "power3" });
        gsap.to(el, {
          x: () => -(el.scrollWidth - innerWidth + 24),
          ease: "none",
          scrollTrigger: {
            trigger: section.current,
            start: "top top",
            end: "bottom bottom",
            scrub,
            invalidateOnRefresh: true,
            onUpdate: (self) => setV(gsap.utils.clamp(-6, 6, self.getVelocity() / -320)),
          },
        });
      }, section);
    });
    return () => {
      alive = false;
      ctx?.revert();
    };
  }, []);

  return (
    <section ref={section} className="loom relative bg-ink-2" aria-labelledby="loom-title" id="loom">
      <div className="loom-stage sticky top-0 flex h-[100svh] flex-col justify-center overflow-hidden [--v:0]">
        <div className="loom-warp pointer-events-none absolute inset-0" aria-hidden="true" />
        <div className="relative px-5">
          <p className="kicker">The loom · {LOOM.length} weaves</p>
          <h2 id="loom-title" className="display mt-2 text-[clamp(2.4rem,11vw,5rem)]">
            Every weave <em className="text-zari-text">has a story</em>
          </h2>
        </div>
        <ul ref={track} className="loom-track rail relative mt-6 flex gap-4 px-5 will-change-transform">
          {LOOM.map((c, i) => (
            <li key={c.slug} className="loom-card w-[64vw] max-w-[320px] shrink-0 [scroll-snap-align:center]">
              <Link to={`/collections/${c.slug}`} className="group block" prefetch="viewport">
                <div className="relative">
                  <ViewTransition name={`weave-${c.slug}`}>
                    <Picture id={coverFor(c)} sizes="(min-width: 640px) 320px, 64vw" className="aspect-[3/4] rounded-[22px] ring-1 ring-zari/25" fallbackColours={c.colours} />
                  </ViewTransition>
                  <div className="absolute inset-0 rounded-[22px] bg-[linear-gradient(180deg,transparent_45%,rgb(18_11_8/0.9))]" />
                  <span className="absolute left-3 top-3 rounded-full bg-ink/60 px-2.5 py-1 text-[0.7rem] tracking-widest text-zari-text backdrop-blur">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  {c.colours.map((col, k) => (
                    <span key={k} className="loom-swatch absolute right-4 h-3.5 w-3.5 rounded-full ring-1 ring-ivory/40" style={{ background: col, bottom: `${30 + k * 6}%`, ["--k" as string]: k }} aria-hidden="true" />
                  ))}
                  <div className="absolute inset-x-4 bottom-4">
                    {c.script && <p className="text-sm text-zari-text">{c.script}</p>}
                    <h3 className="display text-[2rem] leading-[0.95]">{c.name}</h3>
                    <p className="mt-1 text-xs text-ivory/70">{c.region}</p>
                  </div>
                </div>
              </Link>
            </li>
          ))}
          <li className="loom-card grid w-[50vw] max-w-[260px] shrink-0 place-items-center">
            <Link to="/collections" className="flex flex-col items-center gap-3 text-center">
              <span className="grid h-20 w-20 place-items-center rounded-full border border-zari text-zari">
                <IconArrow size={28} />
              </span>
              <span className="display text-2xl italic">All collections</span>
            </Link>
          </li>
        </ul>
      </div>
    </section>
  );
}
