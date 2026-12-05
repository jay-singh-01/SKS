// Device tiers, decided once before first paint by the inline script in root.tsx (TIER_SCRIPT),
// written to <html data-tier="a|b|c">. Tier A additionally needs a working WebGL2 context (checked lazily).
//   A: >= 6 cores, deviceMemory >= 6 (where available), no Save-Data, no reduced motion
//   B: mid-range
//   C: <= 4 cores with <= 3 GB, Save-Data, 2g/3g, or prefers-reduced-motion
export type Tier = "a" | "b" | "c";

export const TIER_SCRIPT = `(function(){try{var d=document.documentElement,n=navigator,c=n.connection||{},m=n.deviceMemory||4,h=n.hardwareConcurrency||4,
rm=matchMedia('(prefers-reduced-motion: reduce)').matches,t='b';
if(rm||c.saveData||/(^|-)(2g|3g)$/.test(c.effectiveType||'')||(h<=4&&m<=3))t='c';else if(h>=6&&m>=6)t='a';
d.dataset.tier=t;var s=sessionStorage.getItem('shobha.splash');d.dataset.splash=rm?'none':s||t==='c'?'return':'first';sessionStorage.setItem('shobha.splash','1');
if(matchMedia('(display-mode: standalone)').matches)d.dataset.standalone='';}catch(e){document.documentElement.dataset.tier='b';document.documentElement.dataset.splash='first'}})();`;

export function getTier(): Tier {
  if (typeof document === "undefined") return "b";
  return (document.documentElement.dataset.tier as Tier) ?? "b";
}

export function downgradeTier() {
  const t = getTier();
  if (t === "a") document.documentElement.dataset.tier = "b";
  else if (t === "b") document.documentElement.dataset.tier = "c";
}

export const reducedMotion = () => typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Watches the first seconds of scrolling with the Long Animation Frames API and drops a tier if it janks. */
export function watchJank() {
  if (typeof PerformanceObserver === "undefined" || !PerformanceObserver.supportedEntryTypes?.includes("long-animation-frame")) return;
  let count = 0;
  let started = 0;
  const obs = new PerformanceObserver((list) => {
    if (!started) return;
    for (const e of list.getEntries()) if (e.duration > 50) count++;
    if (count > 5) {
      downgradeTier();
      obs.disconnect();
    }
  });
  obs.observe({ type: "long-animation-frame", buffered: false });
  const onScroll = () => {
    if (!started) {
      started = performance.now();
      setTimeout(() => obs.disconnect(), 3000);
    }
  };
  addEventListener("scroll", onScroll, { passive: true, once: true });
}
