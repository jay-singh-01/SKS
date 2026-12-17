// Directions · Call · WhatsApp for one store, plus the shared "Ask on WhatsApp" button with its fallback chain.
// Buttons whose data is missing are hidden, never broken.
import { useEffect, useState } from "react";
import type { Store } from "@content/stores";
import { askLink, directionsUrl, telUrl, waUrl } from "~/lib/links";
import { openState, type OpenState } from "~/lib/hours";
import { orderedStores, useLocation } from "~/lib/state";
import { t } from "~/lib/i18n";
import { haptic } from "~/lib/haptics";
import { IconDirections, IconPhone, IconWhatsApp } from "./Icons";

export function StoreActions({ store, compact = false }: { store: Store; compact?: boolean }) {
  const size = compact ? "min-h-11 px-4 text-sm" : "";
  return (
    <div className="flex flex-wrap gap-2">
      <a className={`btn btn-gold ${size}`} href={directionsUrl(store)} target="_blank" rel="noopener" onClick={() => haptic()}>
        <IconDirections size={18} /> {t.store.directions}
      </a>
      {store.phone && (
        <a className={`btn btn-ghost ${size}`} href={telUrl(store)} onClick={() => haptic()}>
          <IconPhone size={18} /> {t.store.call}
        </a>
      )}
      {store.whatsapp && (
        <a className={`btn btn-wa ${size}`} href={waUrl(store.whatsapp, t.wa.general(store.town))} target="_blank" rel="noopener" onClick={() => haptic()}>
          <IconWhatsApp size={18} /> {t.store.whatsapp}
        </a>
      )}
    </div>
  );
}

/** "Ask on WhatsApp", becoming Call and then Directions when no WhatsApp number exists yet. */
export function AskButton({ text, store, className = "", small = false }: { text: string; store?: Store; className?: string; small?: boolean }) {
  useLocation(); // re-render when the nearest store becomes known
  const link = askLink(store, orderedStores(), text);
  const label = link.kind === "wa" ? (store && link.store.id !== store.id ? `WhatsApp ${link.store.town}` : t.item.ask) : link.kind === "tel" ? `Call ${link.store.town}` : `Directions to ${link.store.town}`;
  const Icon = link.kind === "wa" ? IconWhatsApp : link.kind === "tel" ? IconPhone : IconDirections;
  return (
    <a
      href={link.href}
      target={link.kind === "tel" ? undefined : "_blank"}
      rel="noopener"
      onClick={() => haptic()}
      className={`btn ${link.kind === "wa" ? "btn-wa" : "btn-ghost"} ${small ? "min-h-10 px-3.5 text-[0.8rem]" : ""} ${className}`}
    >
      <Icon size={small ? 16 : 18} /> {label}
    </a>
  );
}

/** Live open/closed state in IST. Rendered after mount so prerendered HTML never shows a stale time. */
export function OpenBadge({ store, className = "" }: { store: Store; className?: string }) {
  const [state, setState] = useState<OpenState | null>(null);
  useEffect(() => {
    const tick = () => setState(openState(store));
    tick();
    const id = setInterval(tick, 60_000);
    return () => clearInterval(id);
  }, [store]);
  if (!state || !state.known) return null;
  return (
    <span className={`inline-flex items-center gap-1.5 text-sm ${className}`}>
      <span className={`relative inline-block h-2 w-2 rounded-full ${state.open ? "bg-emerald-400" : "bg-ivory-dim/60"}`}>
        {state.open && <span className="absolute inset-0 rounded-full bg-emerald-400 [animation:pulse-ring_1.8s_var(--ease-silk)_infinite]" />}
      </span>
      {state.label}
    </span>
  );
}
