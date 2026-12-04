// "Open now" computed in India Standard Time from a store's weekly hours, wherever the visitor is.
import type { Store } from "@content/stores";

export const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const toMin = (hhmm: string) => +hhmm.slice(0, 2) * 60 + +hhmm.slice(3, 5);

/** Day (0 = Monday) and minutes since midnight in IST. */
export function istNow(date = new Date()) {
  const ist = new Date(date.getTime() + 330 * 60_000);
  return { day: (ist.getUTCDay() + 6) % 7, minutes: ist.getUTCHours() * 60 + ist.getUTCMinutes() };
}

export function formatTime(hhmm: string) {
  const m = toMin(hhmm);
  const h = Math.floor(m / 60), mm = m % 60;
  const h12 = ((h + 11) % 12) + 1;
  return `${h12}${mm ? `:${String(mm).padStart(2, "0")}` : ""} ${h < 12 ? "AM" : "PM"}`;
}

export type OpenState = { known: false } | { known: true; open: boolean; label: string };

export function openState(store: Store, date = new Date()): OpenState {
  if (!store.hours) return { known: false };
  const { day, minutes } = istNow(date);
  const today = store.hours[day];
  if (today && minutes >= toMin(today[0]) && minutes < toMin(today[1])) {
    return { known: true, open: true, label: `Open now · closes ${formatTime(today[1])}` };
  }
  if (today && minutes < toMin(today[0])) return { known: true, open: false, label: `Closed · opens ${formatTime(today[0])}` };
  for (let i = 1; i <= 7; i++) {
    const d = (day + i) % 7;
    const h = store.hours[d];
    if (h) return { known: true, open: false, label: `Closed · opens ${i === 1 ? "tomorrow" : DAYS[d]} ${formatTime(h[0])}` };
  }
  return { known: true, open: false, label: "Closed" };
}

export function hoursTable(store: Store) {
  if (!store.hours) return null;
  return store.hours.map((h, i) => ({ day: DAYS[i], text: h ? `${formatTime(h[0])} – ${formatTime(h[1])}` : "Closed" }));
}
