// node --test tests/unit : open-now logic in IST, including edge times.
import { test } from "node:test";
import assert from "node:assert/strict";
import { openState, istNow, formatTime } from "../../app/lib/hours.ts";
import { stores } from "../../content/stores.ts";

const store = (id: string) => stores.find((s) => s.id === id)!;
// An IST wall-clock time expressed as a UTC Date (IST = UTC+5:30).
const ist = (y: number, mo: number, d: number, h: number, mi: number) => new Date(Date.UTC(y, mo - 1, d, h, mi) - 330 * 60_000);

test("istNow converts to India time regardless of the machine's zone", () => {
  // 2026-12-07 is a Monday
  assert.deepEqual(istNow(ist(2026, 12, 7, 10, 0)), { day: 0, minutes: 600 });
});

test("formatTime", () => {
  assert.equal(formatTime("09:15"), "9:15 AM");
  assert.equal(formatTime("21:00"), "9 PM");
  assert.equal(formatTime("12:00"), "12 PM");
});

test("Nandyal: just before opening, open, just before closing, just after closing", () => {
  const s = store("nandyal");
  assert.deepEqual(openState(s, ist(2026, 12, 7, 9, 14)), { known: true, open: false, label: "Closed · opens 9:15 AM" });
  assert.equal((openState(s, ist(2026, 12, 7, 9, 15)) as { open: boolean }).open, true);
  assert.equal((openState(s, ist(2026, 12, 7, 21, 14)) as { label: string }).label, "Open now · closes 9:15 PM");
  assert.deepEqual(openState(s, ist(2026, 12, 7, 21, 15)), { known: true, open: false, label: "Closed · opens tomorrow 9:15 AM" });
});

test("Adoni closes at 7 PM on Sunday and 9:30 PM on weekdays", () => {
  const s = store("adoni");
  // 2026-12-13 is a Sunday
  assert.equal((openState(s, ist(2026, 12, 13, 18, 59)) as { label: string }).label, "Open now · closes 7 PM");
  assert.equal((openState(s, ist(2026, 12, 13, 19, 0)) as { open: boolean }).open, false);
  assert.equal((openState(s, ist(2026, 12, 14, 21, 0)) as { label: string }).label, "Open now · closes 9:30 PM");
});

test("Raichur has no published hours, so the state is unknown (and hidden)", () => {
  assert.deepEqual(openState(store("raichur")), { known: false });
});
