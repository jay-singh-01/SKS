// S2 Stories rail, "New at the store": Instagram-style rings. Seen rings turn from gold to grey.
import { lazy, Suspense, useMemo, useState } from "react";
import { Picture } from "~/components/Picture";
import { buildRings } from "~/lib/stories";
import { useSeenStories } from "~/lib/state";
import { haptic } from "~/lib/haptics";

const StoryViewer = lazy(() => import("~/components/StoryViewer"));

export function StoriesRail() {
  const rings = useMemo(() => buildRings(), []);
  const seen = useSeenStories();
  const [open, setOpen] = useState<number | null>(null);
  if (!rings.length) return null;
  return (
    <section className="relative bg-ink pb-4 pt-6" aria-label="New at the store">
      <div className="flex items-end justify-between px-5">
        <h2 className="kicker">New at the store</h2>
        <span className="text-xs text-ivory-dim">Tap to watch</span>
      </div>
      <ul className="rail mt-4 flex gap-4 overflow-x-auto px-5 pb-2 [scroll-snap-type:x_mandatory]">
        {rings.map((r, i) => {
          const isSeen = seen.includes(r.id);
          return (
            <li key={r.id} className="shrink-0 [scroll-snap-align:start]">
              <button
                className="flex w-[78px] flex-col items-center gap-2 active:scale-95 transition-transform"
                onClick={() => (haptic(), setOpen(i))}
                aria-label={`${r.label} story, ${r.frames.length} ${r.frames.length === 1 ? "frame" : "frames"}`}
              >
                <span className={`rounded-full p-[2.5px] ${isSeen ? "bg-ivory/20" : "bg-[conic-gradient(from_200deg,#8a6a26,#e9cd84,#b3122e,#e9cd84,#8a6a26)]"}`}>
                  <span className="block rounded-full bg-ink p-[2.5px]">
                    {r.video ? (
                      <img src={`/video/${r.video}.avif`} alt="" width={66} height={66} loading="lazy" className="h-[66px] w-[66px] rounded-full object-cover" />
                    ) : (
                      <Picture id={r.cover} sizes="80px" className="h-[66px] w-[66px] rounded-full" position="50% 25%" />
                    )}
                  </span>
                </span>
                <span className={`w-full truncate text-center text-[0.72rem] ${isSeen ? "text-ivory-dim" : "text-ivory"}`}>{r.label}</span>
              </button>
            </li>
          );
        })}
      </ul>
      {open !== null && (
        <Suspense fallback={null}>
          <StoryViewer rings={rings} start={open} onClose={() => setOpen(null)} />
        </Suspense>
      )}
    </section>
  );
}
