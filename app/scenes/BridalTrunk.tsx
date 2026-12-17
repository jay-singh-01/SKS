// S7 Bridal: "the wedding trunk". A wooden trunk whose lid opens on scroll while bridal drapes rise out of it
// in a layered parallax collage (CSS view timelines). Gold-foil shimmer follows device tilt, only after the
// visitor taps "Turn on shimmer" (iOS asks permission). Ends with "Plan a bridal visit" on WhatsApp.
import { useEffect, useRef, useState } from "react";
import { stores } from "@content/stores";
import { Picture } from "~/components/Picture";
import { Supergraphic } from "~/components/Supergraphic";
import { Paisley } from "~/components/Ornaments";
import { IconSparkle, IconWhatsApp } from "~/components/Icons";
import { askLink } from "~/lib/links";
import { orderedStores, useLocation } from "~/lib/state";
import { t } from "~/lib/i18n";

const DRAPES = ["bride-red-1", "bride-green", "bride-red-2", "bride-veil"];

export function BridalTrunk({ standalone = false }: { standalone?: boolean }) {
  const ref = useRef<HTMLElement>(null);
  const [shimmer, setShimmer] = useState(false);
  useEffect(() => {
    if (!shimmer) return;
    const el = ref.current!;
    const onTilt = (e: DeviceOrientationEvent) => {
      el.style.setProperty("--tx", `${Math.max(-1, Math.min(1, (e.gamma ?? 0) / 35))}`);
      el.style.setProperty("--ty", `${Math.max(-1, Math.min(1, ((e.beta ?? 45) - 45) / 35))}`);
    };
    addEventListener("deviceorientation", onTilt);
    return () => removeEventListener("deviceorientation", onTilt);
  }, [shimmer]);

  const enableShimmer = async () => {
    const DOE = DeviceOrientationEvent as unknown as { requestPermission?: () => Promise<string> };
    try {
      if (DOE.requestPermission && (await DOE.requestPermission()) !== "granted") return;
      setShimmer(true);
    } catch {}
  };

  return (
    <section ref={ref} className={`cv trunk relative overflow-hidden bg-maroon ${shimmer ? "is-shimmer" : ""}`} aria-labelledby="bridal-title" id="bridal">
      <div className="checks pointer-events-none absolute inset-0 opacity-40" aria-hidden="true" />
      <div className="pointer-events-none absolute inset-x-0 top-10 flex justify-center text-ivory/[0.08]" aria-hidden="true">
        <Supergraphic word="pelli" className="h-[26vh]" />
      </div>
      <div className="relative px-5 pt-20">
        {standalone ? (
          <h1 id="bridal-title" className="display mt-2 text-[clamp(3rem,14vw,7rem)]">The wedding <em className="text-zari-text">trunk</em></h1>
        ) : (
          <h2 id="bridal-title" className="display mt-2 text-[clamp(2.6rem,12vw,6rem)]">The wedding <em className="text-zari-text">trunk</em></h2>
        )}
        <p className="mt-3 max-w-sm text-ivory/80">Muhurtham pattu, reception drapes and every ritual in between. Open the trunk.</p>
      </div>

      <div className="trunk-stage relative mx-auto mt-6 h-[128vw] max-h-[640px] w-full max-w-[520px]">
        {/* The lid, hinged at its left edge, swings up and stays propped open beside the drapes */}
        <svg viewBox="0 0 400 220" overflow="visible" className="absolute inset-x-[4%] bottom-0 z-[5] w-[92%] overflow-visible" aria-hidden="true">
          <defs>
            <linearGradient id="wood-lid" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="#7a3218" />
              <stop offset="1" stopColor="#3a150a" />
            </linearGradient>
          </defs>
          <g className="trunk-lid">
            <path d="M20 72 Q200 -8 380 72 Z" fill="url(#wood-lid)" stroke="#E8B64A" strokeWidth="3" strokeLinejoin="round" />
            <path d="M44 66 Q200 6 356 66" fill="none" stroke="#E8B64A" strokeWidth="1.4" strokeDasharray="2 6" />
            <circle cx="200" cy="40" r="7" fill="#E8B64A" />
          </g>
        </svg>
        {/* Drapes rising out of the trunk in a fan */}
        {DRAPES.map((d, i) => (
          <div
            key={d}
            className="trunk-drape absolute bottom-[24%] w-[40%] overflow-hidden rounded-t-[999px] rounded-b-xl shadow-[0_20px_50px_rgb(0_0_0/0.5)] ring-1 ring-zari/40"
            style={{ left: `${[11, 24, 38, 49][i]}%`, ["--i" as string]: i, ["--r" as string]: `${(i - 1.5) * 8}deg`, ["--y" as string]: `${Math.abs(i - 1.5) * 7}%`, zIndex: [2, 4, 3, 1][i], aspectRatio: "3/4.4" }}
          >
            <Picture id={d} sizes="50vw" className="h-full w-full" position="50% 20%" />
            <div className="foil absolute inset-0" aria-hidden="true" />
          </div>
        ))}
        {/* The trunk body (original SVG), in front of the drapes */}
        <svg viewBox="0 0 400 220" className="absolute inset-x-[4%] bottom-0 z-10 w-[92%]" aria-hidden="true">
          <defs>
            <linearGradient id="wood" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="#6b2a14" />
              <stop offset="1" stopColor="#3a150a" />
            </linearGradient>
          </defs>
          <rect x="20" y="70" width="360" height="140" rx="10" fill="url(#wood)" stroke="#E8B64A" strokeWidth="3" />
          <path d="M20 100h360M20 180h360" stroke="#E8B64A" strokeWidth="2" />
          {Array.from({ length: 18 }, (_, i) => (
            <path key={i} d={`M${30 + i * 20} 100l10-12 10 12z`} fill="#E8B64A" opacity=".85" />
          ))}
          <rect x="180" y="118" width="40" height="44" rx="6" fill="#E8B64A" />
          <circle cx="200" cy="136" r="5" fill="#3a150a" />
          <path d="M200 141v10" stroke="#3a150a" strokeWidth="3" />
        </svg>
        <Paisley className="absolute -left-4 bottom-[30%] z-0 h-24 text-zari/40" />
        <Paisley className="absolute -right-4 bottom-[50%] z-0 h-20 -scale-x-100 text-zari/40" />
      </div>

      <div className="relative px-5 pb-20 pt-10">
        <BridalVisit />
        <button className="btn btn-ghost mt-3 w-full" onClick={enableShimmer} aria-pressed={shimmer}>
          <IconSparkle size={18} /> {shimmer ? "Shimmer on: tilt your phone" : "Turn on shimmer"}
        </button>
      </div>
    </section>
  );
}

export function BridalVisit() {
  useLocation();
  const [date, setDate] = useState("");
  const [town, setTown] = useState("");
  const ordered = orderedStores();
  const store = stores.find((s) => s.id === town) ?? ordered[0];
  const pretty = date ? new Date(date + "T12:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" }) : "";
  const link = askLink(store, ordered, t.wa.bridal(pretty, store.town));
  return (
    <form className="rounded-3xl border border-zari/40 bg-ink/50 p-5 backdrop-blur" onSubmit={(e) => (e.preventDefault(), window.open(link.href, link.kind === "tel" ? "_self" : "_blank"))}>
      <h3 className="display text-3xl">Plan a bridal visit</h3>
      <p className="mt-1 text-sm text-ivory/75">Tell us the wedding date; we'll suggest the best day to come and see the bridal silks.</p>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <label className="text-xs text-ivory/70">
          Wedding date
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="mt-1 block min-h-12 w-full rounded-xl border border-zari/40 bg-ink px-3 text-ivory [color-scheme:dark]" />
        </label>
        <label className="text-xs text-ivory/70">
          Store
          <select value={town} onChange={(e) => setTown(e.target.value)} className="mt-1 block min-h-12 w-full rounded-xl border border-zari/40 bg-ink px-3 text-ivory">
            <option value="">{ordered[0].town} (nearest)</option>
            {stores.map((s) => (
              <option key={s.id} value={s.id}>{s.town}</option>
            ))}
          </select>
        </label>
      </div>
      <button className={`btn mt-4 w-full ${link.kind === "wa" ? "btn-wa" : "btn-gold"}`} type="submit">
        <IconWhatsApp size={18} /> {link.kind === "wa" ? "Send on WhatsApp" : link.kind === "tel" ? `Call ${link.store.town}` : `Directions to ${link.store.town}`}
      </button>
    </form>
  );
}
