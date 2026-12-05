// S1 Hero, "the unfurling pallu".
// The hero image is in the HTML, eager, fetchpriority=high; its entrance is CSS keyframes from first render (LCP-safe).
// Tier A adds a WebGL2 silk shader on top once it's ready; tiers B/C keep the CSS Ken Burns + sheen.
import { lazy, Suspense, useEffect, useState } from "react";
import { Link } from "react-router";
import { site } from "@content/site";
import { currentFestival } from "@content/festivals";
import { Picture } from "~/components/Picture";
import { Supergraphic } from "~/components/Supergraphic";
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

  const lines = ["Five towns.", "One family", "of silk."];
  return (
    <section className="hero relative h-[100svh] min-h-[560px] overflow-hidden bg-ink" aria-labelledby="hero-title">
      <div className="hero-media absolute inset-0 origin-top lg:left-[44%]">
        <Picture id="hero" priority sizes="100vw" className="absolute inset-0" imgClassName="hero-img" position="50% 22%" alt="A woman wearing a purple silk saree with a broad gold zari border" />
        {gl && (
          <Suspense fallback={null}>
            <SilkShader image="hero" />
          </Suspense>
        )}
        <div className="sheen absolute inset-0 opacity-70" aria-hidden="true" />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgb(18_11_8/0.55)_0%,transparent_22%,transparent_45%,rgb(18_11_8/0.7)_72%,#120b08_100%)] lg:bg-[linear-gradient(90deg,#120b08_0%,rgb(18_11_8/0.6)_14%,transparent_40%),linear-gradient(180deg,rgb(18_11_8/0.5)_0%,transparent_20%)]" aria-hidden="true" />
      </div>

      {/* Cycling script word: పట్టు → ರೇಷ್ಮೆ → Silk */}
      <div className="hero-word pointer-events-none absolute inset-x-0 top-[13%] h-[22vh] text-ivory/[0.13] lg:inset-x-auto lg:left-0 lg:top-auto lg:bottom-[4%] lg:h-[24vh] lg:w-[44%] lg:text-ivory/[0.07]" aria-hidden="true">
        <Supergraphic word="pattu" className="hero-cycle absolute left-1/2 h-full -translate-x-1/2 [--i:0]" />
        <Supergraphic word="reshme" className="hero-cycle absolute left-1/2 h-full -translate-x-1/2 [--i:1]" />
        <span className="hero-cycle display absolute inset-x-0 text-center text-[22vh] italic leading-none [--i:2]">Silk</span>
      </div>

      <div className="absolute inset-x-0 bottom-0 px-5 pb-[calc(2rem+var(--safe-bottom))] lg:bottom-auto lg:right-auto lg:top-1/2 lg:w-[50%] lg:-translate-y-1/2 lg:px-16 lg:pb-0">
        {festival && (
          <p className="hero-fade mb-4 inline-flex items-center gap-2 rounded-full border border-[var(--accent)]/60 bg-ink/50 px-3 py-1.5 text-xs tracking-wide text-ivory backdrop-blur [--d:0]">
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" /> {festival.name} · {festival.line}
          </p>
        )}
        <p className="kicker hero-fade [--d:1]">{t.hero.kicker}</p>
        <h1 id="hero-title" className="display mt-3 text-[clamp(3.4rem,17vw,9rem)] text-ivory lg:text-[clamp(4rem,6.4vw,7.25rem)]">
          {lines.map((l, i) => (
            <span key={l} className="-mb-[0.1em] block overflow-hidden pb-[0.16em]">
              <span className={`hero-line block ${i === 1 ? "italic text-zari-text" : ""}`} style={{ ["--d" as string]: i }}>
                {l}
              </span>
            </span>
          ))}
        </h1>
        <p className="hero-fade mt-4 max-w-sm text-[0.98rem] text-ivory/80 [--d:4]">
          {site.brandName} in Raichur, Adoni, Kurnool, Nandyal and Anantapur. Come and feel the silk.
        </p>
        <div className="hero-fade mt-6 flex flex-wrap gap-3 [--d:5]">
          <button className="btn btn-gold" onClick={openPicker}>
            <IconCompass size={18} /> {t.hero.cta}
          </button>
          <Link to="/collections" className="btn btn-ghost" prefetch="intent">
            {t.hero.secondary}
          </Link>
        </div>
      </div>

      <div className="hero-fade pointer-events-none absolute bottom-8 right-5 hidden flex-col items-center gap-2 text-[0.65rem] tracking-[0.3em] text-ivory/60 sm:flex [--d:6]" aria-hidden="true">
        <span className="h-14 w-px overflow-hidden bg-ivory/15">
          <span className="block h-1/2 w-full bg-zari [animation:scroll-cue_1.8s_var(--ease-drape)_infinite]" />
        </span>
        SCROLL
      </div>
    </section>
  );
}
