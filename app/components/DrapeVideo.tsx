// A drape clip from content/videos (transcoded by scripts/videos.mjs). Shows its poster first, loads only
// metadata once it's near, plays muted inline only while ≥60% visible, pauses otherwise.
// Tier C (low-end, Save-Data, reduced motion): never autoplays; a tap plays it.
import { useEffect, useRef, useState } from "react";
import videos from "~/generated/videos.json";
import { getTier } from "~/motion/tier";

type Meta = { w: number; h: number; color: string };
export const videoMeta = (slot: string) => (videos as Record<string, Meta>)[slot];
export const videoSlots = () => Object.keys(videos as Record<string, Meta>);

export function DrapeVideo({ slot, className = "", label, autoPlay = false }: { slot: string; className?: string; label: string; autoPlay?: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [near, setNear] = useState(autoPlay);
  const [tapToPlay, setTapToPlay] = useState(false);
  const meta = videoMeta(slot);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    // React doesn't reliably set the muted property, and browsers only autoplay muted video.
    v.muted = true;
    v.defaultMuted = true;
    const lowEnd = getTier() === "c";
    setTapToPlay(lowEnd);
    const nearIO = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: "100% 0px" });
    const playIO = new IntersectionObserver(
      ([e]) => {
        if (lowEnd) return;
        if (e.intersectionRatio >= 0.6) v.play().catch((err) => err?.name === "NotAllowedError" && setTapToPlay(true));
        else v.pause();
      },
      { threshold: [0, 0.6] },
    );
    nearIO.observe(v);
    playIO.observe(v);
    return () => {
      nearIO.disconnect();
      playIO.disconnect();
    };
  }, []);

  if (!meta) return null;
  return (
    <div className={`${className.includes("absolute") ? "" : "relative "}overflow-hidden ${className}`} style={{ backgroundColor: meta.color }}>
      <video
        ref={ref}
        className="h-full w-full object-cover"
        src={near ? `/video/${slot}.mp4` : undefined}
        poster={near ? `/video/${slot}.avif` : undefined}
        preload={near ? "metadata" : "none"}
        muted
        playsInline
        loop
        autoPlay={autoPlay && getTier() !== "c"}
        aria-label={label}
        width={meta.w}
        height={meta.h}
      />
      {tapToPlay && (
        <button
          className="absolute inset-0 grid place-items-center"
          aria-label={`Play ${label}`}
          onClick={() => {
            ref.current?.play();
            setTapToPlay(false);
          }}
        >
          <span className="grid h-16 w-16 place-items-center rounded-full bg-ink/60 text-ivory backdrop-blur">▶</span>
        </button>
      )}
    </div>
  );
}
