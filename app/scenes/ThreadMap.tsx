// S3 "The thread that connects us". An original, stylised embroidered map of the five towns.
// The section is ~2.6 screens tall with a sticky stage (the "pin"); a named CSS view timeline draws the
// gold thread Raichur → Adoni → Kurnool → Nandyal → Anantapur and blooms each pin as the thread arrives.
// Runs off the main thread. Tier C and older browsers get the finished map, static.
import { useState } from "react";
import { stores } from "@content/stores";
import { Supergraphic } from "~/components/Supergraphic";
import { Numeral } from "~/components/Ornaments";
import { openStore, openPicker } from "~/components/Sheets";
import { IconCompass } from "~/components/Icons";
import { locate } from "~/lib/geo";
import { setLocation, useLocation } from "~/lib/state";
import { t } from "~/lib/i18n";
import { haptic } from "~/lib/haptics";

const W = 400, H = 540;
const proj = (lat: number, lng: number) => ({ x: 30 + ((lng - 77.0) / 1.75) * 340, y: 40 + ((16.45 - lat) / 2.05) * 480 });
// Fraction of the thread's length at which it reaches each town (in route order).
const ARRIVE = [0, 0.21, 0.47, 0.63, 1];
const THREAD = "M99 97 C60 140 60 200 83 234 C110 270 190 150 232 185 C270 215 300 220 319 265 C340 320 250 420 147 455";

export function ThreadMap() {
  const { coords, ordered } = useLocation();
  const [busy, setBusy] = useState(false);
  const pts = stores.map((s) => ({ s, ...proj(s.lat, s.lng) }));
  const you = coords ? proj(coords.lat, coords.lng) : null;
  const youClamped = you && { x: Math.min(W - 12, Math.max(12, you.x)), y: Math.min(H - 12, Math.max(12, you.y)) };
  const nearest = ordered?.[0];
  const np = nearest && proj(nearest.lat, nearest.lng);

  return (
    <section className="map-scroll relative bg-ink" aria-labelledby="map-title" id="stores">
      <div className="map-stage sticky top-0 flex h-[100svh] flex-col overflow-hidden px-5 pt-20">
        <Numeral className="pointer-events-none absolute -right-4 bottom-[18%] text-[46vw] opacity-30 sm:text-[22rem]">05</Numeral>
        <div className="relative">
          <p className="kicker">Five showrooms</p>
          <h2 id="map-title" className="display mt-2 text-[clamp(2.4rem,11vw,5rem)]">
            The thread that <em className="text-zari-text">connects</em> us
          </h2>
        </div>

        <div className="relative mx-auto mt-2 aspect-[400/540] w-full max-w-[min(100%,calc((100svh-15rem)*0.74))] flex-1 [max-height:calc(100svh-15rem)]">
          <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 h-full w-full" aria-hidden="true">
            <defs>
              <linearGradient id="zari-grad" x1="0" x2="1" y1="0" y2="1">
                <stop offset="0" stopColor="#8a6a26" />
                <stop offset=".5" stopColor="#f0d58e" />
                <stop offset="1" stopColor="#b98f37" />
              </linearGradient>
              <filter id="glow"><feGaussianBlur stdDeviation="2.5" /></filter>
            </defs>
            {/* Embroidered rivers (stitched lines) and the state border */}
            <g fill="none" strokeLinecap="round">
              <path d="M0 60 C80 40 160 70 220 110 C240 130 250 160 253 169 C300 150 350 120 400 110" stroke="#0F5E7A" strokeWidth="5" strokeDasharray="7 5" opacity=".75" />
              <path d="M0 250 C40 220 80 165 108 160 C160 152 210 175 253 169" stroke="#0F5E7A" strokeWidth="4" strokeDasharray="6 5" opacity=".75" />
              <path d="M150 0 C120 60 70 120 60 170 C50 230 70 300 40 380 L18 540" stroke="#C9A44C" strokeWidth="1" strokeDasharray="2 6" opacity=".55" />
            </g>
            <g fontFamily="var(--font-sans)" fontSize="10" letterSpacing="2" fill="#C9A44C" opacity=".7">
              <text x="40" y="70" transform="rotate(-8 40 70)">KRISHNA</text>
              <text x="120" y="150" transform="rotate(-4 120 150)">TUNGABHADRA</text>
              <text x="20" y="420" transform="rotate(-80 20 420)">KARNATAKA</text>
              <text x="300" y="420">ANDHRA PRADESH</text>
            </g>
            {/* Ghost of the full route, then the gold thread that draws on scroll */}
            <path d={THREAD} fill="none" stroke="#C9A44C" strokeOpacity=".15" strokeWidth="2" strokeDasharray="3 4" />
            <path className="map-thread-glow" d={THREAD} pathLength={1} fill="none" stroke="#f0d58e" strokeWidth="5" filter="url(#glow)" opacity=".5" />
            <path className="map-thread" d={THREAD} pathLength={1} fill="none" stroke="url(#zari-grad)" strokeWidth="2.6" strokeLinecap="round" />
            {youClamped && np && (
              <g className="[animation:fade-in_600ms_both]">
                <path d={`M${youClamped.x} ${youClamped.y} L${np.x} ${np.y}`} stroke="#e9cd84" strokeWidth="1.6" strokeDasharray="4 4" fill="none" pathLength={1} style={{ strokeDashoffset: 0 }} />
                <circle cx={youClamped.x} cy={youClamped.y} r="6" fill="#e9cd84" />
                <circle cx={youClamped.x} cy={youClamped.y} r="12" fill="none" stroke="#e9cd84" className="origin-center [animation:pulse-ring_1.6s_infinite] [transform-box:fill-box]" />
              </g>
            )}
          </svg>

          {pts.map(({ s, x, y }, i) => (
            <button
              key={s.id}
              onClick={() => openStore(s.id)}
              className="map-pin absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center"
              style={{ left: `${(x / W) * 100}%`, top: `${(y / H) * 100}%`, ["--at" as string]: `${8 + ARRIVE[i] * 74}%` }}
              aria-label={`${s.town}: ${s.signageName}. Open store details`}
            >
              <span className="relative grid h-11 w-11 place-items-center">
                <span className="absolute inset-0 rounded-full bg-[var(--accent)]/25 [animation:pulse-ring_2.4s_var(--ease-silk)_infinite]" />
                <svg viewBox="0 0 24 24" className="relative h-7 w-7 text-zari drop-shadow-[0_0_8px_rgb(233_205_132/0.8)]" aria-hidden="true">
                  {Array.from({ length: 6 }, (_, k) => (
                    <ellipse key={k} cx="12" cy="6.5" rx="3" ry="5.5" fill="currentColor" opacity=".85" transform={`rotate(${k * 60} 12 12)`} />
                  ))}
                  <circle cx="12" cy="12" r="3.2" fill="#B3122E" />
                </svg>
              </span>
              <span className="mt-0.5 whitespace-nowrap rounded-full bg-ink/80 px-2.5 py-0.5 text-[0.78rem] font-semibold tracking-wide text-ivory backdrop-blur">
                {s.town}
                {nearest?.id === s.id && <span className="text-zari-text"> · {nearest.km.toFixed(0)} km</span>}
              </span>
              <Supergraphic word={s.scriptName} className="map-script mt-0.5 h-5 text-zari/80" />
            </button>
          ))}
        </div>

        <div className="relative flex flex-wrap items-center gap-3 pb-[calc(1.5rem+var(--safe-bottom))] pt-3">
          <button
            className="btn btn-gold"
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              try {
                setLocation(await locate());
                haptic(14);
              } catch {
                openPicker();
              }
              setBusy(false);
            }}
          >
            <IconCompass size={18} /> {busy ? t.store.locating : nearest ? `Nearest: ${nearest.town}` : t.store.nearest}
          </button>
          {nearest ? (
            <button className="btn btn-ghost" onClick={() => openStore(nearest.id)}>
              Open {nearest.town}
            </button>
          ) : (
            <p className="text-xs text-ivory-dim">Tap a flower to meet a store.</p>
          )}
        </div>
      </div>
    </section>
  );
}
