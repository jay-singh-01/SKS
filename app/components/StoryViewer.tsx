// Full-screen story viewer: progress bars, tap left/right, hold to pause, swipe down to close.
import { useCallback, useEffect, useRef, useState } from "react";
import { LazyMotion, domMax, m } from "motion/react";
import { storeById } from "@content/stores";
import type { Ring } from "~/lib/stories";
import { itemById, weaveName, displayName } from "~/lib/images";
import { markStorySeen } from "~/lib/state";
import { directionsUrl } from "~/lib/links";
import { t } from "~/lib/i18n";
import { Picture } from "./Picture";
import { DrapeVideo, videoMeta } from "./DrapeVideo";
import { AskButton } from "./StoreActions";
import { Heart } from "./Heart";
import { IconClose, IconDirections } from "./Icons";
import { spring } from "~/motion/tokens";

const FRAME_MS = 5000;

export default function StoryViewer({ rings, start, onClose }: { rings: Ring[]; start: number; onClose: () => void }) {
  const [ri, setRi] = useState(start);
  const [fi, setFi] = useState(0);
  const [paused, setPaused] = useState(false);
  const [progress, setProgress] = useState(0);
  const holdTimer = useRef(0);
  const ring = rings[ri];
  const frame = ring.frames[fi];
  const item = frame.itemId ? itemById(frame.itemId) : undefined;
  const store = frame.storeId ? storeById(frame.storeId) : undefined;

  const next = useCallback(() => {
    setProgress(0);
    if (fi < ring.frames.length - 1) setFi(fi + 1);
    else if (ri < rings.length - 1) (setRi(ri + 1), setFi(0));
    else onClose();
  }, [fi, ri, ring.frames.length, rings.length, onClose]);
  const prev = () => {
    setProgress(0);
    if (fi > 0) setFi(fi - 1);
    else if (ri > 0) (setRi(ri - 1), setFi(0));
  };

  useEffect(() => {
    markStorySeen(ring.id);
  }, [ring.id]);
  useEffect(() => {
    if (paused) return;
    let raf = 0;
    const t0 = performance.now() - progress * FRAME_MS;
    const tick = (now: number) => {
      const p = (now - t0) / FRAME_MS;
      if (p >= 1) return next();
      setProgress(p);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paused, ri, fi]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") next();
      if (e.key === "ArrowLeft") prev();
    };
    addEventListener("keydown", onKey);
    document.documentElement.style.overflow = "hidden";
    return () => {
      removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = "";
    };
  });

  return (
    <LazyMotion features={domMax}>
    <m.div
      role="dialog"
      aria-modal="true"
      aria-label={`${ring.label} story`}
      className="fixed inset-0 z-[90] bg-ink"
      initial={{ opacity: 0, scale: 0.92 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={spring.sheet}
      drag="y"
      dragConstraints={{ top: 0, bottom: 0 }}
      dragElastic={{ top: 0, bottom: 0.7 }}
      onDragEnd={(_, info) => info.offset.y > 120 && onClose()}
    >
      {frame.video && videoMeta(frame.video) ? (
        <DrapeVideo key={`${ri}-${fi}`} slot={frame.video} label={frame.caption} autoPlay className="absolute inset-0" />
      ) : (
        <Picture key={`${ri}-${fi}`} id={frame.image} sizes="100vw" className="absolute inset-0" imgClassName="[animation:kenburns_6s_linear_both]" position="50% 25%" />
      )}
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgb(0_0_0/0.55),transparent_20%,transparent_55%,rgb(0_0_0/0.85))]" />

      <div className="absolute inset-x-3 top-[max(0.75rem,env(safe-area-inset-top))] flex gap-1" aria-hidden="true">
        {ring.frames.map((_, i) => (
          <span key={i} className="h-[3px] flex-1 overflow-hidden rounded-full bg-ivory/30">
            <span className="block h-full origin-left bg-ivory" style={{ transform: `scaleX(${i < fi ? 1 : i === fi ? progress : 0})` }} />
          </span>
        ))}
      </div>
      <div className="absolute inset-x-3 top-[calc(max(0.75rem,env(safe-area-inset-top))+12px)] flex items-center justify-between">
        <p className="text-sm font-semibold">{ring.label}</p>
        <button onClick={onClose} className="grid h-11 w-11 place-items-center rounded-full" aria-label="Close story">
          <IconClose />
        </button>
      </div>

      {/* Tap zones: left third goes back, the rest forward; hold anywhere to pause. */}
      <div
        className="absolute inset-x-0 bottom-48 top-20 flex"
        onPointerDown={() => (holdTimer.current = window.setTimeout(() => setPaused(true), 180))}
        onPointerUp={() => {
          clearTimeout(holdTimer.current);
          setTimeout(() => setPaused(false), 0);
        }}
      >
        <button className="w-1/3" aria-label="Previous" onClick={() => !paused && prev()} />
        <button className="flex-1" aria-label="Next" onClick={() => !paused && next()} />
      </div>

      <div className="absolute inset-x-0 bottom-0 px-5 pb-[calc(1.5rem+var(--safe-bottom))]">
        {item && <p className="kicker">{weaveName(item.weave)}</p>}
        <p className="display mt-2 text-3xl leading-tight">{item ? displayName(item) : frame.caption}</p>
        {item && <p className="mt-1 text-sm text-ivory/75">{frame.caption.split(" · ").slice(1).join(" · ")}</p>}
        {frame.credit && <p className="mt-1 text-xs text-ivory/60">{frame.credit}</p>}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <AskButton store={store} text={item ? t.wa.item(displayName(item), weaveName(item.weave), item.id) : frame.credit ? t.wa.similar(frame.caption) : t.wa.general(store?.town ?? "")} small />
          {store && (
            <a className="btn btn-ghost min-h-10 px-3.5 text-[0.8rem]" href={directionsUrl(store)} target="_blank" rel="noopener">
              <IconDirections size={16} /> {store.town}
            </a>
          )}
          {item && <Heart id={item.id} />}
        </div>
      </div>
    </m.div>
    </LazyMotion>
  );
}
