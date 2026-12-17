// Small client-side stores shared across the app (shortlist, location, seen stories).
// localStorage is wrapped in try/catch everywhere: private windows and blocked storage must not break the page.
import { useSyncExternalStore } from "react";
import { stores } from "@content/stores";
import { byDistance, type StoreWithKm } from "./geo";

function createStore<T>(initial: T, persistKey?: string, migrate?: (v: T) => T) {
  let value = initial;
  let loaded = !persistKey;
  const listeners = new Set<() => void>();
  const load = () => {
    if (loaded) return;
    loaded = true;
    try {
      const raw = localStorage.getItem(persistKey!);
      if (raw) value = migrate ? migrate(JSON.parse(raw)) : JSON.parse(raw);
    } catch {}
  };
  return {
    get: () => (load(), value),
    set(next: T) {
      value = next;
      if (persistKey) try { localStorage.setItem(persistKey, JSON.stringify(next)); } catch {}
      listeners.forEach((l) => l());
    },
    subscribe(l: () => void) {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    initial,
  };
}

function useStore<T>(s: ReturnType<typeof createStore<T>>) {
  return useSyncExternalStore(s.subscribe, s.get, () => s.initial);
}

// Shortlist ("My trunk")
// Catalogue ids that were renamed (old → new), so sarees saved under the old id stay in the trunk.
export const RENAMED_IDS: Record<string, string> = { "vandana-broacade-silk-saree": "vandana-brocade-silk-saree" };
const trunk = createStore<string[]>([], "shobha.trunk.v1", (ids) => ids.map((id) => RENAMED_IDS[id] ?? id));
export const useTrunk = () => useStore(trunk);
export const trunkStore = trunk;
export function toggleTrunk(id: string) {
  const cur = trunk.get();
  const has = cur.includes(id);
  trunk.set(has ? cur.filter((x) => x !== id) : [...cur, id]);
  return !has;
}
export function addToTrunk(id: string) {
  if (!trunk.get().includes(id)) trunk.set([...trunk.get(), id]);
}

// Seen stories (gold ring turns grey)
const seen = createStore<string[]>([], "shobha.stories.seen.v1");
export const useSeenStories = () => useStore(seen);
export const markStorySeen = (id: string) => !seen.get().includes(id) && seen.set([...seen.get(), id]);

// One-time hints (Weave Lens etc.)
const hints = createStore<string[]>([], "shobha.hints.v1");
export const useHints = () => useStore(hints);
export const dismissHint = (id: string) => !hints.get().includes(id) && hints.set([...hints.get(), id]);

// Location: kept in memory only, never persisted or sent anywhere.
type Loc = { coords: { lat: number; lng: number } | null; ordered: StoreWithKm[] | null };
const loc = createStore<Loc>({ coords: null, ordered: null });
export const useLocation = () => useStore(loc);
export const setLocation = (coords: { lat: number; lng: number }) => loc.set({ coords, ordered: byDistance(coords) });
/** Stores ordered nearest-first when the location is known, else in the default order. */
export const orderedStores = () => loc.get().ordered ?? stores;

// Accent colour (festival theme and colour dial write to the --accent CSS variable)
export function setAccent(hex: string) {
  try { document.documentElement.style.setProperty("--accent", hex); } catch {}
}
