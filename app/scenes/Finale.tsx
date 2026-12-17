// S9 Festival edit, the visit call-to-action, and the knot where the zari thread ends.
import { useEffect, useState } from "react";
import { Link } from "react-router";
import { currentFestival, defaultTheme, type Festival } from "@content/festivals";
import { collectionBySlug } from "@content/collections";
import { stores } from "@content/stores";
import { Picture } from "~/components/Picture";
import { coverFor } from "~/lib/images";
import { OpenBadge } from "~/components/StoreActions";
import { openPicker, openStore } from "~/components/Sheets";
import { Monogram } from "~/components/Monogram";
import { Kolam, TempleBorder } from "~/components/Ornaments";
import { IconArrow } from "~/components/Icons";
import { useLocation } from "~/lib/state";
import { t } from "~/lib/i18n";

export function FestivalEdit() {
  const [f, setF] = useState<Festival | null | undefined>(undefined);
  useEffect(() => setF(currentFestival()), []);
  const theme = f ?? defaultTheme;
  const col = collectionBySlug(theme.featured);
  const days = f?.day && f.confirmed ? Math.ceil((new Date(f.day + "T00:00:00+05:30").getTime() - Date.now()) / 864e5) : null;
  if (!col) return null;
  return (
    <section className="cv relative overflow-hidden bg-ink py-20" aria-labelledby="fest-title" style={{ ["--fest" as string]: theme.accent }}>
      <div className="absolute inset-0 opacity-30" style={{ background: `radial-gradient(90% 60% at 80% 10%, ${theme.accent}, transparent 70%)` }} aria-hidden="true" />
      <Kolam className="pointer-events-none absolute -right-16 top-10 h-64 w-64 text-zari/20" size={7} />
      <div className="relative px-5">
        <p className="kicker" style={{ color: theme.accent === "#5A0F1E" ? "#e2c47a" : theme.accent }}>
          {f ? `${f.name} edit` : "This season"}
        </p>
        {f?.script && <p className="mt-1 text-lg text-ivory/60" lang="te">{f.script}</p>}
        <h2 id="fest-title" className="display mt-2 text-[clamp(2.4rem,11vw,5rem)]">{theme.line}</h2>
        {days !== null && days >= 0 && (
          <p className="mt-3 inline-flex items-baseline gap-2 rounded-full border border-ivory/20 px-4 py-2 text-sm">
            <span className="display text-2xl text-zari-text">{days}</span> {days === 1 ? "day" : "days"} to {f!.name}
          </p>
        )}
        <Link to={`/collections/${col.slug}`} className="unpack group mt-8 block overflow-hidden rounded-[28px] ring-1 ring-zari/30">
          <div className="relative">
            <Picture id={coverFor(col)} sizes="100vw" className="aspect-[4/5] sm:aspect-[16/9]" imgClassName="unpack-img" fallbackColours={col.colours} />
            <div className="absolute inset-0 bg-[linear-gradient(180deg,transparent_50%,rgb(34_5_27/0.9))]" />
            <div className="absolute inset-x-5 bottom-5 flex items-end justify-between gap-4">
              <div>
                <p className="kicker">Featured</p>
                <p className="display text-4xl">{col.name}</p>
              </div>
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-zari text-ink transition-transform group-active:scale-90">
                <IconArrow />
              </span>
            </div>
          </div>
        </Link>
      </div>
    </section>
  );
}

export function VisitCTA() {
  const { ordered } = useLocation();
  const list = ordered ?? stores;
  return (
    <section className="cv ivory-page relative overflow-hidden pb-16 pt-20" aria-labelledby="visit-title">
      <TempleBorder tone="maroon" className="absolute inset-x-0 top-0" />
      <div className="px-5">
        <p className="kicker">Visit us</p>
        <h2 id="visit-title" className="display mt-2 text-[clamp(3rem,15vw,7.5rem)]">
          {t.footer.visit.split(" ").slice(0, 2).join(" ")} <em className="text-maroon">{t.footer.visit.split(" ").slice(2).join(" ")}</em>
        </h2>
        <p className="mt-3 max-w-sm text-ink/70">Photos can't show the weight of real zari. Five showrooms are waiting to unfold it for you.</p>
      </div>
      <ul className="mt-8 grid gap-3 px-5 sm:grid-cols-2 lg:grid-cols-5">
        {list.map((s) => {
          const km = "km" in s ? (s as { km: number }).km : undefined;
          return (
            <li key={s.id} className="reveal">
              <button onClick={() => openStore(s.id)} className="flex min-h-20 w-full items-center justify-between rounded-2xl bg-ink px-5 py-4 text-left text-ivory active:scale-[0.98] transition-transform">
                <span>
                  <span className="display block text-3xl leading-none">{s.town}</span>
                  <span className="mt-1 block text-xs text-ivory/65">
                    {s.signageName}
                    {km !== undefined && ` · ${km.toFixed(0)} km`}
                  </span>
                  <OpenBadge store={s} className="mt-1 text-xs text-ivory/80" />
                </span>
                <IconArrow className="text-zari" />
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/** Where the zari thread ends: it ties a knot that becomes the monogram. */
export function Knot() {
  return (
    <section className="relative flex flex-col items-center overflow-hidden bg-ink pb-14 pt-16 text-center" aria-label="You've met all five stores">
      <Kolam className="pointer-events-none absolute left-1/2 top-6 h-[340px] w-[340px] -translate-x-1/2 text-zari/15" size={9} />
      <svg viewBox="0 0 120 160" className="knot relative h-36 w-28 text-zari" aria-hidden="true">
        <path className="knot-line" pathLength={1} d="M60 0 V60 C60 80 30 82 34 100 C38 118 82 116 86 98 C90 80 60 78 60 100 V118" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
      </svg>
      <Monogram className="knot-mono relative -mt-6 h-16 w-16 text-zari drop-shadow-[0_0_18px_rgb(233_205_132/0.5)]" />
      <p className="kicker relative mt-6">The thread ends here</p>
      <p className="display relative mt-2 text-[2.4rem] italic leading-tight">You've met all<br />five stores.</p>
      <p className="relative mt-3 text-sm text-ivory-dim">Now come and feel the silk.</p>
      <div className="relative mt-6 flex gap-2">
        <button className="btn btn-gold" onClick={openPicker}>Find your nearest Shobha</button>
      </div>
    </section>
  );
}

/** The continuous zari thread down the home page: a single path whose stroke follows scroll progress. */
export function ZariThread() {
  return (
    <svg className="zari-thread pointer-events-none absolute inset-y-0 left-0 z-[1] h-full w-full" viewBox="0 0 100 1000" preserveAspectRatio="none" aria-hidden="true">
      <path
        pathLength={1}
        d="M4 0 C2 50 7 90 4 140 S1 230 6 300 S2 380 5 440 S7 520 3 600 S1 680 6 760 S2 860 5 930 S4 980 4 1000"
        fill="none"
        stroke="#C9A44C"
        strokeWidth="1.4"
        vectorEffect="non-scaling-stroke"
        strokeOpacity=".55"
      />
    </svg>
  );
}
