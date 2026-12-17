// Saree Swipe: a card stack. Swipe right to save, left to skip; the WhatsApp button asks about the saree.
// Cards drag horizontally only, so scrolling the page over a card never triggers an action.
// Buttons do the same for accessibility. Every 10 cards, a "your trunk so far" card (part of the deck, not a pop-up).
import { useMemo, useState } from "react";
import { Link } from "react-router";
import { AnimatePresence, LazyMotion, domMax, m, useMotionValue, useTransform, type PanInfo } from "motion/react";
import { catalogue, lifestyle, displayName, weaveName, itemCaption, type CatalogueItem } from "~/lib/images";
import { addToTrunk, orderedStores, useTrunk } from "~/lib/state";
import { askLink, share } from "~/lib/links";
import { haptic } from "~/lib/haptics";
import { t } from "~/lib/i18n";
import { spring } from "~/motion/tokens";
import { Picture } from "./Picture";
import { IconClose, IconHeart, IconWhatsApp, IconShare } from "./Icons";

type Card = { kind: "item"; item: CatalogueItem } | { kind: "summary"; n: number } | { kind: "end" };

function shuffle<T>(a: T[], seed: number) {
  const r = [...a];
  for (let i = r.length - 1; i > 0; i--) {
    seed = (seed * 9301 + 49297) % 233280;
    const j = Math.floor((seed / 233280) * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
}

export function SwipeDeck({ limit, onExhausted }: { limit?: number; onExhausted?: () => void }) {
  const [round, setRound] = useState(1);
  const deck: Card[] = useMemo(() => {
    // Lifestyle photography first (studio mannequin shots after), so the deck opens beautifully.
    const pool = limit ? lifestyle() : [...shuffle(lifestyle(), round * 7919), ...shuffle(catalogue.filter((i) => i.supplier === "ksic"), round)];
    const items = (limit ? shuffle(pool, round * 7919) : pool).slice(0, limit ?? pool.length);
    const out: Card[] = [];
    items.forEach((item, i) => {
      out.push({ kind: "item", item });
      if (!limit && (i + 1) % 10 === 0) out.push({ kind: "summary", n: i + 1 });
    });
    if (!limit) out.push({ kind: "end" });
    return out;
  }, [round, limit]);
  const [pos, setPos] = useState(0);
  const [exitDir, setExitDir] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  const advance = (dir: "left" | "right" | "ask") => {
    const card = deck[pos];
    if (card?.kind === "item") {
      if (dir === "right") addToTrunk(card.item.id), haptic(12);
      if (dir === "ask") {
        const l = askLink(undefined, orderedStores(), t.wa.item(displayName(card.item), weaveName(card.item.weave), card.item.id));
        window.open(l.href, l.kind === "tel" ? "_self" : "_blank");
      }
    }
    setExitDir(dir === "left" ? { x: -600, y: 40 } : dir === "right" ? { x: 600, y: 40 } : { x: 0, y: -260 });
    if (pos + 1 >= deck.length) {
      onExhausted?.();
      setRound((r) => r + 1);
      setPos(0);
    } else setPos(pos + 1);
  };

  const visible = deck.slice(pos, pos + 3);
  return (
    <LazyMotion features={domMax}>
    <div className="relative">
      <div className="relative mx-auto aspect-[3/4.3] w-full max-w-[420px]">
        <AnimatePresence custom={exitDir}>
          {visible
            .map((card, i) => <SwipeCard key={`${round}-${pos + i}`} card={card} depth={i} onSwipe={advance} exitDir={exitDir} />)
            .reverse()}
        </AnimatePresence>
      </div>
      <div className="mt-5 flex items-center justify-center gap-5">
        <button className="grid h-16 w-16 place-items-center rounded-full border border-ivory/25 bg-ink-2 text-ivory/80 active:scale-90 transition-transform" aria-label="Skip" onClick={() => advance("left")}>
          <IconClose size={26} />
        </button>
        <button className="grid h-14 w-14 place-items-center rounded-full bg-[#177a42] text-white active:scale-90 transition-transform" aria-label={t.item.ask} data-wa onClick={() => advance("ask")}>
          <IconWhatsApp size={24} />
        </button>
        <button className="grid h-16 w-16 place-items-center rounded-full bg-zari text-ink active:scale-90 transition-transform" aria-label={t.item.heart} onClick={() => advance("right")}>
          <IconHeart size={28} filled />
        </button>
      </div>
    </div>
    </LazyMotion>
  );
}

function SwipeCard({ card, depth, onSwipe, exitDir }: { card: Card; depth: number; onSwipe: (d: "left" | "right") => void; exitDir: { x: number; y: number } }) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotate = useTransform(x, [-220, 220], [-14, 14]);
  const like = useTransform(x, [30, 140], [0, 1]);
  const nope = useTransform(x, [-140, -30], [1, 0]);
  const top = depth === 0;
  const onEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.x > 110 || info.velocity.x > 700) onSwipe("right");
    else if (info.offset.x < -110 || info.velocity.x < -700) onSwipe("left");
  };
  return (
    <m.div
      className="absolute inset-0 touch-pan-y overflow-hidden rounded-[28px] bg-ink-2 shadow-[0_24px_60px_rgb(0_0_0/0.55)] ring-1 ring-zari/30"
      style={{ x, y, rotate, zIndex: 10 - depth }}
      initial={{ scale: 0.9, y: 30, opacity: 0 }}
      animate={{ scale: 1 - depth * 0.05, y: depth * 16, opacity: depth > 1 ? 0.6 : 1 }}
      exit={{ x: exitDir.x, y: exitDir.y, opacity: 0, transition: { duration: 0.35 } }}
      transition={spring.card}
      drag={top ? "x" : false}
      dragDirectionLock
      dragSnapToOrigin
      dragElastic={0.9}
      onDragEnd={onEnd}
    >
      {card.kind === "item" ? (
        <>
          <Picture id={card.item.id} sizes="420px" className="absolute inset-0" position="50% 25%" />
          <div className="absolute inset-0 bg-[linear-gradient(180deg,transparent_50%,rgb(34_5_27/0.92))]" />
          <m.span style={{ opacity: like }} className="absolute left-5 top-6 -rotate-12 rounded-lg border-[3px] border-zari px-3 py-1 text-2xl font-black tracking-wider text-zari">SAVE</m.span>
          <m.span style={{ opacity: nope }} className="absolute right-5 top-6 rotate-12 rounded-lg border-[3px] border-ivory/70 px-3 py-1 text-2xl font-black tracking-wider text-ivory/80">SKIP</m.span>
          <div className="absolute inset-x-5 bottom-5">
            <p className="kicker">{weaveName(card.item.weave)}</p>
            <h3 className="display mt-1 text-[2rem] leading-[0.95]">{displayName(card.item)}</h3>
            <p className="mt-1 text-[0.7rem] text-ivory/60">{itemCaption(card.item)}</p>
          </div>
        </>
      ) : card.kind === "summary" ? (
        <SummaryCard n={card.n} />
      ) : (
        <div className="checks absolute inset-0 grid place-items-center p-8 text-center">
          <div>
            <p className="kicker">You've seen everything</p>
            <p className="display mt-3 text-4xl">Come see more in store.</p>
            <p className="mt-3 text-sm text-ivory-dim">Swipe again to reshuffle.</p>
          </div>
        </div>
      )}
    </m.div>
  );
}

function SummaryCard({ n }: { n: number }) {
  const trunk = useTrunk();
  return (
    <div className="checks absolute inset-0 flex flex-col items-center justify-center gap-4 p-8 text-center">
      <p className="kicker">{n} sarees seen</p>
      <p className="display text-5xl">Your trunk so far</p>
      <p className="text-ivory-dim">{trunk.length} saved</p>
      <div className="flex gap-2">
        <Link to="/shortlist" className="btn btn-gold">Open my trunk</Link>
        <button className="btn btn-ghost" onClick={() => share({ title: "My Shobha trunk", url: `${location.origin}/shortlist?items=${trunk.join(",")}` })}>
          <IconShare size={18} />
        </button>
      </div>
    </div>
  );
}
