// S1 Hero, "the silk box".
// A rani-lacquer field like the lid of a Kanchi silk box: the name stamped in gold foil, and an arched window that
// cracks open onto the silk. On scroll the arch swells and the name lifts away, as if the box is being opened.
// The hero image is in the HTML, eager, fetchpriority=high; every entrance is CSS keyframes from first render (LCP-safe).
// Tier A adds the WebGL2 silk shader inside the arch once the page has settled.
import { lazy, Suspense, useEffect, useState } from "react";
import { Link } from "react-router";
import { site } from "@content/site";
import { stores } from "@content/stores";
import { collections } from "@content/collections";
import { currentFestival } from "@content/festivals";
import { Picture } from "~/components/Picture";
import { openPicker } from "~/components/Sheets";
import { IconCompass } from "~/components/Icons";
import { getTier } from "~/motion/tier";
import { t } from "~/lib/i18n";

const SilkShader = lazy(() => import("~/gl/SilkShader"));

export function Hero() {
  const [gl, setGl] = useState(false);
  const [festival, setFestival] = useState<ReturnType<typeof currentFestival>>(null);
  useEffect(() => {
    setFestival(currentFestival());
    if (getTier() !== "a") return;
    const start = () => setGl(true);
    // Start the shader after the page has settled, so it never competes with LCP.
    const idle = typeof requestIdleCallback === "function";
    const id = idle ? requestIdleCallback(start, { timeout: 2500 }) : setTimeout(start, 1800);
    return () => (idle ? cancelIdleCallback(id as number) : clearTimeout(id as ReturnType<typeof setTimeout>));
  }, []);

  const weaves = collections.filter((c) => c.kind === "weave").map((c) => c.name);
  return (
    <section className="hero box-hero relative overflow-hidden" aria-labelledby="hero-title">
      <div className="box-stage relative flex min-h-[100svh] flex-col px-5 pb-[calc(3.6rem+var(--safe-bottom))] pt-[4.6rem] lg:grid lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-10 lg:px-16 lg:pb-24 lg:pt-24">
        <div className="lacquer pointer-events-none absolute inset-0" aria-hidden="true" />

        {/* The name, stamped in foil. Decorative: the heading below carries the words. */}
        <p className="box-word display relative z-10 select-none whitespace-nowrap text-center italic leading-[0.8] lg:col-start-1 lg:row-start-1 lg:self-start lg:text-left" aria-hidden="true">
          {"Shobha".split("").map((ch, i) => (
            <span key={i} className="box-letter foil-text inline-block" style={{ ["--d" as string]: i }}>
              {ch}
            </span>
          ))}
        </p>

        {/* The arched window onto the silk */}
        <div className="box-arch relative z-0 mx-auto -mt-[7vw] w-[min(82vw,440px)] flex-1 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:mt-0 lg:h-[min(78svh,720px)] lg:w-full lg:max-w-[520px] lg:flex-none">
          <div className="box-arch-frame absolute -inset-[7px] rounded-t-full rounded-b-[30px]" aria-hidden="true" />
          <div className="box-arch-window hero-media absolute inset-0 overflow-hidden rounded-t-full rounded-b-[24px]">
            <Picture id="hero" priority sizes="(min-width: 1024px) 520px, 82vw" className="absolute inset-0" imgClassName="hero-img" position="50% 18%" alt="A woman wearing a purple silk saree with a broad gold zari border" />
            {gl && (
              <Suspense fallback={null}>
                <SilkShader image="hero" />
              </Suspense>
            )}
            <div className="sheen absolute inset-0 opacity-60" aria-hidden="true" />
            <div className="absolute inset-0 bg-[linear-gradient(180deg,transparent_55%,rgb(34_5_27/0.55))]" aria-hidden="true" />
          </div>
          {festival && (
            <p className="hero-fade absolute inset-x-3 bottom-3 z-10 mx-auto flex w-fit max-w-full items-center gap-2 rounded-full bg-ink/70 px-3 py-1.5 text-xs text-ivory backdrop-blur [--d:3]">
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-zari" aria-hidden="true" />
              <span className="truncate">{festival.name} · {festival.line}</span>
            </p>
          )}
        </div>

        <div className="relative z-10 mt-4 text-center lg:col-start-1 lg:row-start-2 lg:mt-0 lg:self-end lg:text-left">
          <h1 id="hero-title" className="display text-[clamp(1.9rem,8.4vw,3.6rem)] leading-[0.98] text-ivory">
            <span className="hero-line block [--d:2]">Five towns.</span>
            <span className="hero-line block italic text-zari-text [--d:3]">One family of silk.</span>
          </h1>
          <p className="hero-fade mx-auto mt-2 max-w-[36ch] text-[0.9rem] leading-snug lg:mt-4 lg:text-base text-ivory/85 lg:mx-0 [--d:4]">
            {site.brandName} in {stores.map((s) => s.town).join(", ").replace(/, ([^,]*)$/, " and $1")}. Come and feel the silk.
          </p>
          <div className="hero-fade mt-4 flex flex-wrap justify-center gap-2.5 lg:mt-6 lg:justify-start [--d:5]">
            <button className="btn btn-gold" onClick={openPicker}>
              <IconCompass size={18} /> {t.hero.cta}
            </button>
            <Link to="/collections" className="btn btn-ghost" prefetch="intent">
              {t.hero.secondary}
            </Link>
          </div>
        </div>
      </div>

      <ZariRibbon words={weaves} className="absolute inset-x-0 bottom-0 z-10" />
    </section>
  );
}

/** A gold zari band with words running through it like a woven border. Decorative. */
export function ZariRibbon({ words, reverse, className = "" }: { words: string[]; reverse?: boolean; className?: string }) {
  return (
    <div className={`zari-ribbon ${reverse ? "reverse" : ""} ${className}`} aria-hidden="true">
      <div className="zari-track">
        {[0, 1].map((k) => (
          <span key={k} className="flex shrink-0 items-center">
            {words.map((w) => (
              <span key={w} className="flex items-center">
                <span className="display px-5 text-[1.15rem] italic">{w}</span>
                <svg viewBox="0 0 12 12" className="h-2.5 w-2.5" aria-hidden="true"><path d="M6 0 7.6 4.4 12 6 7.6 7.6 6 12 4.4 7.6 0 6 4.4 4.4Z" fill="currentColor" /></svg>
              </span>
            ))}
          </span>
        ))}
      </div>
    </div>
  );
}
