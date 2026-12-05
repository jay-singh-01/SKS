// S6 "Play with silk": the colour dial ("Rang") and the Weave Lens.
// Drag the half-circle dial with the thumb; it snaps to each colour with a tiny vibration, re-tints
// --accent across the page and live-filters the sarees above it (keyed CSS entrances).
import { useMemo, useRef, useState } from "react";
import { Link } from "react-router";
import { colourFamilies } from "@content/quiz";
import { catalogue } from "~/lib/images";
import { ItemCard } from "~/components/ItemCard";
import { Supergraphic } from "~/components/Supergraphic";
import { setAccent } from "~/lib/state";
import { haptic } from "~/lib/haptics";

const STEP = 26; // degrees between swatches

export function Play() {
  const families = useMemo(() => {
    const present = colourFamilies.filter((f) => catalogue.some((i) => i.colours.includes(f.id)));
    return [{ id: "all", label: "All colours", hex: "#C9A44C" }, ...present];
  }, []);
  const [index, setIndex] = useState(0);
  const [angle, setAngle] = useState(0);
  const [dragging, setDragging] = useState(false);
  const drag = useRef<{ x: number; a: number } | null>(null);
  const moved = useRef(false);
  const fam = families[index];
  const items = (fam.id === "all" ? catalogue : catalogue.filter((i) => i.colours.includes(fam.id))).slice(0, 8);

  const settle = (a: number) => {
    const i = Math.max(0, Math.min(families.length - 1, Math.round(-a / STEP)));
    setAngle(-i * STEP);
    choose(i);
  };
  const choose = (i: number) => {
    if (i === index) return;
    setIndex(i);
    haptic(4);
    setAccent(families[i].id === "all" ? "#C9A44C" : families[i].hex);
  };

  return (
    <section className="cv relative overflow-hidden bg-ink pb-8 pt-20" aria-labelledby="play-title" id="play">
      <div className="pointer-events-none absolute -left-10 top-24 h-40 w-[120%] text-ivory/[0.05]" aria-hidden="true">
        <Supergraphic word="rangu" className="h-full" />
      </div>
      <div className="relative px-5">
        <p className="kicker">Play with silk</p>
        <h2 id="play-title" className="display mt-2 text-[clamp(2.4rem,11vw,5rem)]">
          Spin the <em style={{ color: "var(--accent)" }} className="transition-colors duration-500">colour</em>
        </h2>
        <p className="mt-2 max-w-sm text-sm text-ivory-dim">Turn the dial to find your colour. Press and hold any saree to see the zari up close.</p>
      </div>

      <ul className="relative mt-6 grid grid-cols-2 gap-x-3 gap-y-6 px-5 md:grid-cols-4" aria-live="polite">
        {items.map((item, i) => (
          <li key={`${fam.id}-${item.id}`} className="dial-in" style={{ ["--i" as string]: i }}>
            <ItemCard item={item} hint={i === 0} compact />
          </li>
        ))}
      </ul>
      <div className="mt-6 px-5 text-center">
        <Link to={fam.id === "all" ? "/collections" : `/collections?colour=${fam.id}`} className="btn btn-ghost">
          See all {fam.id === "all" ? "" : fam.label.toLowerCase()} sarees
        </Link>
      </div>

      {/* The dial */}
      <div className="sticky bottom-0 z-10 mt-6 h-[230px] select-none overflow-hidden [touch-action:pan-y]">
        <div className="absolute inset-x-0 bottom-0 h-full bg-[linear-gradient(180deg,transparent,#120b08_55%)]" />
        <p className="absolute inset-x-0 top-[22px] text-center text-sm font-semibold tracking-wide" aria-live="polite">
          {fam.label}
        </p>
        <div className="absolute left-1/2 top-[64px] h-0 w-0">
          <span className="absolute -left-[1px] -top-[16px] h-3 w-[2px] rounded bg-ivory" aria-hidden="true" />
        </div>
        <div
          role="slider"
          tabIndex={0}
          aria-label="Colour dial"
          aria-valuemin={0}
          aria-valuemax={families.length - 1}
          aria-valuenow={index}
          aria-valuetext={fam.label}
          onKeyDown={(e) => {
            const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
            if (!d) return;
            const i = Math.max(0, Math.min(families.length - 1, index + d));
            setAngle(-i * STEP);
            choose(i);
          }}
          onPointerDown={(e) => {
            (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
            drag.current = { x: e.clientX, a: angle };
            moved.current = false;
            setDragging(true);
          }}
          onPointerMove={(e) => {
            if (!drag.current) return;
            if (Math.abs(e.clientX - drag.current.x) > 6) moved.current = true;
            const a = Math.max(-(families.length - 1) * STEP - 10, Math.min(10, drag.current.a + (e.clientX - drag.current.x) * 0.35));
            setAngle(a);
            const i = Math.max(0, Math.min(families.length - 1, Math.round(-a / STEP)));
            choose(i);
          }}
          onPointerUp={() => {
            drag.current = null;
            setDragging(false);
            settle(angle);
          }}
          className="absolute left-1/2 top-[64px] h-[520px] w-[520px] cursor-grab rounded-full border border-zari/30 outline-none [touch-action:none] focus-visible:ring-2 focus-visible:ring-zari"
          style={{
            transform: `translateX(-50%) rotate(${angle}deg)`,
            transition: dragging ? "none" : "transform 520ms var(--ease-silk)",
            background: "radial-gradient(circle, transparent 62%, rgb(201 164 76 / 0.08) 62.5%, transparent 70%)",
          }}
        >
          {families.map((f, i) => (
            <button
              key={f.id}
              tabIndex={-1}
              aria-hidden="true"
              onClick={() => {
                if (moved.current) return; // the end of a drag, not a tap
                setAngle(-i * STEP);
                choose(i);
              }}
              className="absolute left-1/2 top-0 h-12 w-12 origin-[24px_260px]"
              style={{ transform: `translateX(-50%) rotate(${i * STEP}deg)` }}
            >
              <span
                className={`block h-full w-full rounded-full ring-2 transition-transform duration-300 ${i === index ? "scale-110 ring-ivory" : "scale-90 ring-ivory/20"}`}
                style={{ background: f.id === "all" ? "conic-gradient(#B3122E,#E8A317,#3E8E41,#0F5E7A,#5B2A86,#C2185B,#B3122E)" : `radial-gradient(circle at 30% 30%, ${f.hex}, color-mix(in oklab, ${f.hex} 60%, black))` }}
              />
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
