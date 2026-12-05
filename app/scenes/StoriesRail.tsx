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
    <section className="relative bg-ink pb-6 pt-8" aria-label="New at the store">
      <div className="flex items-end justify-between px-5">
        <div>
          <p className="kicker">Stories</p>
          <h2 className="display mt-1 text-[1.9rem] leading-none">New at <em className="text-zari-text">the store</em></h2>
        </div>
        <span className="pb-1 text-xs text-ivory-dim">Tap to watch</span>
      </div>
      <ul className="rail mt-4 flex gap-4 overflow-x-auto px-5 pb-2 [scroll-snap-type:x_mandatory]">
        {rings.map((r, i) => {
          const isSeen = seen.includes(r.id);
          return (
            <li key={r.id} className="shrink-0 [scroll-snap-align:start]">
              <button
                className="flex w-[88px] flex-col items-center gap-2 active:scale-95 transition-transform"
                onClick={() => (haptic(), setOpen(i))}
                aria-label={`${r.label} story, ${r.frames.length} ${r.frames.length === 1 ? "frame" : "frames"}`}
              >
                <span className="relative grid place-items-center rounded-full p-[3px]">
                  <span aria-hidden="true" className={`absolute inset-0 rounded-full ${isSeen ? "bg-ivory/20" : "bg-[conic-gradient(from_0deg,#8a6a26,#f0d58e,#b3122e,#e9cd84,#8a6a26)] [animation:spin_6s_linear_infinite]"}`} />
                  <span className="relative block rounded-full bg-ink p-[3px]">
                    {r.video ? (
                      <img src={`/video/${r.video}.avif`} alt="" width={76} height={76} loading="lazy" className="h-[76px] w-[76px] rounded-full object-cover" />
                    ) : (
                      <Picture id={r.cover} sizes="80px" className="h-[76px] w-[76px] rounded-full" position="50% 25%" />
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
