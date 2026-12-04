// Sheet controller. The panels themselves (and Motion) load only when a sheet is first opened.
import { lazy, Suspense, useSyncExternalStore } from "react";
import { haptic } from "~/lib/haptics";

type SheetState = { kind: "store"; id: string } | { kind: "picker" } | null;
let sheet: SheetState = null;
let everOpened = false;
const subs = new Set<() => void>();
const setSheet = (s: SheetState) => {
  sheet = s;
  if (s) everOpened = true;
  subs.forEach((f) => f());
};
export const openStore = (id: string) => (haptic(), setSheet({ kind: "store", id }));
export const openPicker = () => (haptic(), setSheet({ kind: "picker" }));
export const closeSheet = () => setSheet(null);
export const useSheet = () => useSyncExternalStore((f) => (subs.add(f), () => subs.delete(f)), () => sheet, () => null);

const SheetPanels = lazy(() => import("./SheetPanels"));
export const preloadSheets = () => import("./SheetPanels");

export function Sheets() {
  useSheet();
  if (!everOpened) return null;
  return (
    <Suspense fallback={null}>
      <SheetPanels />
    </Suspense>
  );
}
