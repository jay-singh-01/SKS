// Bottom sheet panels (lazy-loaded on first open): a single store, or the store picker with "Nearest to me".
// Drag down or tap outside to close.
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { AnimatePresence, LazyMotion, domMax, m, useDragControls } from "motion/react";
import { stores, storeById } from "@content/stores";
import { site } from "@content/site";
import { spring } from "~/motion/tokens";
import { locate } from "~/lib/geo";
import { setLocation, useLocation } from "~/lib/state";
import { t } from "~/lib/i18n";
import { haptic } from "~/lib/haptics";
import { displayPhone } from "~/lib/links";
import { OpenBadge, StoreActions } from "./StoreActions";
import { IconClose, IconCompass, IconArrow } from "./Icons";
import { StoreArt } from "./StoreArt";
import { closeSheet, openStore, useSheet } from "./Sheets";

export default function SheetPanels() {
  const s = useSheet();
  const panel = useRef<HTMLDivElement>(null);
  const controls = useDragControls();

  useEffect(() => {
    if (!s) return;
    const prev = document.activeElement as HTMLElement | null;
    panel.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && closeSheet();
    addEventListener("keydown", onKey);
    document.documentElement.style.overflow = "hidden";
    return () => {
      removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = "";
      prev?.focus?.();
    };
  }, [s]);

  return (
    <LazyMotion features={domMax}>
    <AnimatePresence>
      {s && (
        <div className="fixed inset-0 z-[70]" key="sheet">
          <m.div className="absolute inset-0 bg-ink/70 backdrop-blur-[2px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={closeSheet} />
          <m.div
            ref={panel}
            role="dialog"
            aria-modal="true"
            aria-label={s.kind === "store" ? storeById(s.id)?.town : "Choose your Shobha store"}
            tabIndex={-1}
            className="absolute inset-x-0 bottom-0 max-h-[88dvh] overflow-y-auto overscroll-contain rounded-t-[28px] border-t border-zari/40 bg-ink-2 pb-[calc(1.5rem+var(--safe-bottom))] shadow-[0_-20px_60px_rgb(0_0_0/0.6)] outline-none"
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={spring.sheet}
            drag="y"
            dragListener={false}
            dragControls={controls}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.6 }}
            onDragEnd={(_, info) => (info.offset.y > 110 || info.velocity.y > 600) && closeSheet()}
          >
            <div className="sticky top-0 z-10 flex justify-center bg-ink-2/95 pb-2 pt-3 backdrop-blur" onPointerDown={(e) => controls.start(e)} style={{ touchAction: "none" }}>
              <span className="h-1.5 w-12 rounded-full bg-ivory/25" />
              <button onClick={closeSheet} className="absolute right-3 top-2 grid h-11 w-11 place-items-center rounded-full text-ivory/80" aria-label="Close">
                <IconClose />
              </button>
            </div>
            {s.kind === "store" ? <StorePanel id={s.id} /> : <PickerPanel />}
          </m.div>
        </div>
      )}
    </AnimatePresence>
    </LazyMotion>
  );
}

function StorePanel({ id }: { id: string }) {
  const store = storeById(id);
  const { ordered } = useLocation();
  if (!store) return null;
  const km = ordered?.find((s) => s.id === id)?.km;
  return (
    <div className="px-5">
      <StoreArt store={store} className="mb-5 aspect-[16/9] rounded-2xl" />
      <p className="kicker">{store.state}</p>
      <h2 className="display mt-1 text-5xl">{store.town}</h2>
      <p className="mt-1 text-ivory-dim">
        {store.signageName}
        {km !== undefined && <span className="text-zari-text"> · {km.toFixed(km < 10 ? 1 : 0)} {t.store.km}</span>}
      </p>
      <OpenBadge store={store} className="mt-3 text-ivory" />
      <p className="mt-3 text-sm leading-relaxed text-ivory-dim">{store.address}</p>
      {store.phone && <p className="mt-1 text-sm text-ivory-dim">{displayPhone(store.phone)}</p>}
      <div className="mt-5">
        <StoreActions store={store} />
      </div>
      <Link to={`/stores/${store.id}`} onClick={closeSheet} className="mt-5 flex min-h-12 items-center justify-between border-t border-ivory/10 pt-4 text-ivory">
        {t.store.view} <IconArrow />
      </Link>
    </div>
  );
}

function PickerPanel() {
  const { ordered } = useLocation();
  const [status, setStatus] = useState<"idle" | "busy" | "denied">("idle");
  const list = ordered ?? stores.map((s) => ({ ...s, km: undefined as number | undefined }));
  return (
    <div className="px-5">
      <p className="kicker">{site.brandName}</p>
      <h2 className="display mt-1 text-4xl">Your nearest Shobha</h2>
      <button
        className="btn btn-gold mt-5 w-full"
        disabled={status === "busy"}
        onClick={async () => {
          setStatus("busy");
          try {
            setLocation(await locate());
            setStatus("idle");
            haptic(14);
          } catch {
            setStatus("denied");
          }
        }}
      >
        <IconCompass size={18} /> {status === "busy" ? t.store.locating : t.store.nearest}
      </button>
      <p className="mt-2 text-center text-xs text-ivory-dim/80" aria-live="polite">
        {status === "denied" ? t.store.locationDenied : "Your location stays on your phone."}
      </p>
      <ul className="mt-4 divide-y divide-ivory/10">
        {list.map((s, i) => (
          <li key={s.id}>
            <button onClick={() => openStore(s.id)} className="flex min-h-16 w-full items-center gap-4 py-3 text-left">
              <span className="display w-9 text-3xl text-zari-text">{String(i + 1).padStart(2, "0")}</span>
              <span className="flex-1">
                <span className="block text-lg font-semibold">{s.town}</span>
                <span className="block text-sm text-ivory-dim">
                  {s.signageName}
                  {s.km !== undefined && ` · ${s.km.toFixed(s.km < 10 ? 1 : 0)} km`}
                </span>
                <OpenBadge store={s} className="text-xs text-ivory-dim" />
              </span>
              <IconArrow className="text-zari" />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
