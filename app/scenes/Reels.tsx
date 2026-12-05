// S5 Drape reels: a full-screen vertical snap feed. Videos (content/videos/) play muted and inline only when
// ≥60% visible and pause otherwise; only metadata loads until a reel is next up. Tier C: tap to play.
// Until real videos exist, catalogue stills play as slow Ken Burns reels with a sheen sweep.
// Never a trap: "Skip reels" is always visible, and the page scrolls on past the last reel.
import { useEffect, useRef, useState } from "react";
import { lifestyle, displayName, weaveName, itemCaption, type CatalogueItem } from "~/lib/images";
import { storeById } from "@content/stores";
import { Picture } from "~/components/Picture";
import { Heart, HeartBurst } from "~/components/Heart";
import { AskButton } from "~/components/StoreActions";
import { addToTrunk } from "~/lib/state";
import { haptic } from "~/lib/haptics";
import { t } from "~/lib/i18n";
import { reels as authored, type Reel } from "@content/reels";
import { DrapeVideo, videoSlots } from "~/components/DrapeVideo";

// One shape for both kinds of reel: the owner's videos first, then catalogue stills.
type ReelData = { key: string; title: string; weave?: string; stores: string[]; caption: string; ref: string; item?: CatalogueItem; video?: string; mood?: boolean };

const VIDEO_REELS: ReelData[] = (() => {
  const slots = videoSlots();
  const listed = authored.filter((r) => slots.includes(r.video));
  const extra: Reel[] = slots.filter((s) => s.startsWith("drape-") && !listed.some((r) => r.video === s)).map((s, i) => ({ video: s, title: `Drape ${i + 1}` }));
  return [...listed, ...extra].map((r) => ({
    key: `v-${r.video}`, title: r.title, weave: r.weave, stores: r.stores ?? [],
    caption: r.credit ?? "Filmed in our showroom", ref: r.video, video: r.video, mood: !!r.credit,
  }));
})();

const STILLS: CatalogueItem[] = (() => {
  const pool = lifestyle();
  const featured = pool.filter((i) => i.featured);
  const seen = new Set<string>();
  const out: CatalogueItem[] = [];
  // One per weave first for variety, then fill.
  for (const i of [...featured, ...pool]) if (!seen.has(i.weave) && out.length < 8) (seen.add(i.weave), out.push(i));
  for (const i of pool) if (out.length < 8 && !out.includes(i)) out.push(i);
  return out;
})();

const REELS: ReelData[] = [
  ...VIDEO_REELS,
  ...STILLS.map((item) => ({ key: item.id, title: displayName(item), weave: item.weave, stores: item.stores, caption: itemCaption(item), ref: item.id, item })),
].slice(0, Math.max(8, VIDEO_REELS.length));

export function Reels() {
  if (!REELS.length) return null;
  return (
    <section className="cv relative bg-ink" aria-labelledby="reels-title" id="reels">
      <div className="px-5 pb-6 pt-20">
        <p className="kicker">Drape reels</p>
        <h2 id="reels-title" className="display mt-2 text-[clamp(2.4rem,11vw,5rem)]">
          See it <em className="text-zari-text">move</em>
        </h2>
        <p className="mt-2 text-sm text-ivory-dim">Swipe up through the reels. Double-tap to save.</p>
      </div>
      <div className="relative">
        <div className="rail h-[100svh] snap-y snap-mandatory overflow-y-auto overscroll-y-auto" role="feed" aria-label="Saree reels">
          {REELS.map((item, i) => (
            <ReelView key={item.key} reel={item} index={i} total={REELS.length} />
          ))}
        </div>
        <a href="#play" className="chip absolute right-4 top-4 z-10 backdrop-blur">
          Skip reels ↓
        </a>
      </div>
    </section>
  );
}

function ReelView({ reel, index, total }: { reel: ReelData; index: number; total: number }) {
  const item = reel.item;
  const ref = useRef<HTMLElement>(null);
  const [active, setActive] = useState(false);
  const [burst, setBurst] = useState(0);
  const lastTap = useRef(0);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setActive(e.intersectionRatio >= 0.6), { threshold: [0, 0.6, 1] });
    io.observe(ref.current!);
    return () => io.disconnect();
  }, []);
  const stores = reel.stores.map((s) => storeById(s)).filter(Boolean);

  return (
    <article
      ref={ref}
      className="relative h-[100svh] snap-start snap-always overflow-hidden"
      aria-posinset={index + 1}
      aria-setsize={total}
      aria-label={reel.title}
      onPointerUp={() => {
        const now = performance.now();
        if (item && now - lastTap.current < 300) {
          addToTrunk(item.id);
          setBurst((b) => b + 1);
          haptic(14);
        }
        lastTap.current = now;
      }}
    >
      {reel.video ? (
        <DrapeVideo slot={reel.video} label={reel.title} className="absolute inset-0" />
      ) : (
        <>
          <Picture id={item!.id} sizes="100vw" className="absolute inset-0" imgClassName={active ? "reel-play" : ""} position="50% 30%" />
          <div className={`sheen absolute inset-0 transition-opacity duration-700 ${active ? "opacity-100" : "opacity-0"}`} />
        </>
      )}
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgb(18_11_8/0.35),transparent_25%,transparent_50%,rgb(18_11_8/0.92))]" />
      {burst > 0 && (
        <span key={burst} className="pointer-events-none absolute left-1/2 top-1/2 h-24 w-24 text-[#ff4d6d] [animation:heart-pop_700ms_var(--ease-silk)_forwards]">
          <svg viewBox="0 0 24 24" fill="currentColor" className="h-full w-full drop-shadow-[0_0_20px_rgb(255_77_109/0.7)]"><path d="M12 20s-7.5-4.6-9.3-9.2C1.4 7.5 3.6 4.5 6.9 4.5c2 0 3.6 1.1 5.1 3 1.5-1.9 3.1-3 5.1-3 3.3 0 5.5 3 4.2 6.3C19.5 15.4 12 20 12 20z" /></svg>
          <HeartBurst />
        </span>
      )}
      <div className="absolute right-3 top-1/2 flex -translate-y-1/2 flex-col items-center gap-4">
        {item && <Heart id={item.id} size={26} className="h-14 w-14" />}
      </div>
      <div className="absolute inset-x-0 bottom-0 px-5 pb-[calc(6.5rem+var(--safe-bottom))]">
        <p className="kicker">{reel.weave ? `${weaveName(reel.weave)} · ` : ""}{String(index + 1).padStart(2, "0")}/{String(total).padStart(2, "0")}</p>
        <h3 className="display mt-2 text-[2.4rem] leading-[0.95]">{reel.title}</h3>
        <div className="mt-3 flex flex-wrap gap-2">
          {stores.length ? stores.map((s) => <span key={s!.id} className="chip">{s!.town}</span>) : !reel.mood && <span className="chip">{t.item.order}</span>}
        </div>
        <p className="mt-2 text-[0.7rem] text-ivory/60">{reel.caption}</p>
        <div className="mt-4">
          <AskButton text={reel.mood ? t.wa.similar(reel.title) : t.wa.item(reel.title, reel.weave ? weaveName(reel.weave) : "saree", reel.ref)} store={stores[0]} />
        </div>
      </div>
    </article>
  );
}
