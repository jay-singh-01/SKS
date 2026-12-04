// Installed-app pull-to-refresh (standalone display mode only): a thread spool winds as you pull and
// spins while refreshing. Browser tabs keep their native pull-to-refresh.
import { useEffect, useState } from "react";
import { IconSpool } from "./Icons";
import { haptic } from "~/lib/haptics";

const THRESHOLD = 90;

export function PullToRefresh() {
  const [pull, setPull] = useState(0);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (!("standalone" in document.documentElement.dataset)) return;
    let startY: number | null = null;
    let dist = 0;
    let armed = false;
    const down = (e: TouchEvent) => {
      startY = scrollY <= 0 ? e.touches[0].clientY : null;
    };
    const move = (e: TouchEvent) => {
      if (startY === null) return;
      dist = Math.max(0, (e.touches[0].clientY - startY) * 0.5);
      if (dist > 0 && scrollY <= 0) e.preventDefault();
      if (!armed && dist > THRESHOLD) (armed = true), haptic(10);
      setPull(Math.min(dist, THRESHOLD * 1.4));
    };
    const up = () => {
      if (startY !== null && dist > THRESHOLD) {
        setBusy(true);
        setTimeout(() => location.reload(), 650);
      } else setPull(0);
      startY = null;
      dist = 0;
      armed = false;
    };
    addEventListener("touchstart", down, { passive: true });
    addEventListener("touchmove", move, { passive: false });
    addEventListener("touchend", up);
    return () => {
      removeEventListener("touchstart", down);
      removeEventListener("touchmove", move);
      removeEventListener("touchend", up);
    };
  }, []);
  if (!pull && !busy) return null;
  const p = Math.min(pull / THRESHOLD, 1);
  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-[58] flex justify-center" style={{ transform: `translateY(${busy ? 60 : pull * 0.8}px)` }} aria-hidden="true">
      <span
        className="grid h-12 w-12 place-items-center rounded-full border border-zari/50 bg-ink text-zari shadow-lg"
        style={{ transform: `rotate(${p * 540}deg)`, animation: busy ? "spin 0.8s linear infinite" : undefined, opacity: 0.3 + p * 0.7 }}
      >
        <IconSpool />
      </span>
    </div>
  );
}
