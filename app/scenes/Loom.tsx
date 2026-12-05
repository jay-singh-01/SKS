// S4 "The loom". Weave cards on a horizontal track that moves like a shuttle as you scroll: a sticky stage
// plus a CSS view timeline (translateX(calc(-100% + 100vw)) across the section), so it runs off the main thread.
// A tiny passive scroll listener (only while the loom is on screen) skews the cards with scroll velocity,
// clamped to 6°, and makes the warp threads shiver. Tapping a card morphs it into the collection page.
// Tier C and browsers without scroll timelines: a native horizontal rail with scroll-snap, no pinning.
import { useEffect, useRef, ViewTransition } from "react";
import { Link } from "react-router";
import { collections } from "@content/collections";
import { Picture } from "~/components/Picture";
import { coverFor } from "~/lib/images";
import { getTier } from "~/motion/tier";
import { IconArrow } from "~/components/Icons";

const LOOM = collections.filter((c) => coverFor(c)).slice(0, 12);

export function Loom() {
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLUListElement>(null);

  useEffect(() => {
    if (getTier() === "c") return;
    const stage = section.current!.querySelector<HTMLElement>(".loom-stage")!;
    let last = scrollY, v = 0, raf = 0, active = false;
    const tick = () => {
      v *= 0.86; // decay back to rest
      stage.style.setProperty("--v", v.toFixed(2));
      raf = Math.abs(v) > 0.05 ? requestAnimationFrame(tick) : (stage.style.setProperty("--v", "0"), 0);
    };
    const onScroll = () => {
      const dy = scrollY - last;
      last = scrollY;
      if (!active) return;
      v = Math.max(-6, Math.min(6, v + dy * -0.06));
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver(([e]) => (active = e.isIntersecting));
    io.observe(section.current!);
    addEventListener("scroll", onScroll, { passive: true });
    return () => {
      io.disconnect();
      removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section ref={section} className="cv-loom loom relative bg-ink-2" aria-labelledby="loom-title" id="loom">
      <div className="loom-stage sticky top-0 flex h-[100svh] flex-col justify-center overflow-hidden [--v:0]">
        <div className="loom-warp pointer-events-none absolute inset-0" aria-hidden="true" />
        <div className="relative px-5">
          <p className="kicker">The loom · {LOOM.length} weaves</p>
          <h2 id="loom-title" className="display mt-2 text-[clamp(2.4rem,11vw,5rem)]">
            Every weave <em className="text-zari-text">has a story</em>
          </h2>
        </div>
        <ul ref={track} className="loom-track rail relative mt-6 flex w-max gap-4 px-5">
          {LOOM.map((c, i) => (
            <li key={c.slug} className="loom-card w-[74vw] max-w-[360px] shrink-0 [scroll-snap-align:center]">
              <Link to={`/collections/${c.slug}`} className="group block" prefetch="viewport">
                <div className="relative">
                  <ViewTransition name={`weave-${c.slug}`}>
                    <Picture id={coverFor(c)} sizes="(min-width: 640px) 360px, 74vw" className="aspect-[3/4.2] max-h-[58svh] rounded-[22px] ring-1 ring-zari/25" fallbackColours={c.colours} />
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
                    <h3 className="display text-[2.3rem] leading-[0.95]">{c.name}</h3>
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
        <div className="relative mx-5 mt-6 flex items-center gap-3" aria-hidden="true">
          <span className="h-px flex-1 overflow-hidden bg-zari/20">
            <span className="loom-progress block h-full origin-left bg-zari" />
          </span>
          <span className="text-xs tracking-[0.2em] text-zari-text">{String(LOOM.length).padStart(2, "0")} WEAVES · TAP ONE</span>
        </div>
      </div>
    </section>
  );
}
