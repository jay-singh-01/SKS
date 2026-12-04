// Lenis smooth wheel scrolling on desktop only. Touch devices keep native momentum scrolling.
import { loadGsap } from "./gsap";
import { reducedMotion } from "./tier";

export async function startSmoothScroll() {
  if (reducedMotion() || matchMedia("(pointer: coarse)").matches) return () => {};
  const [{ default: Lenis }, { gsap, ScrollTrigger }] = await Promise.all([import("lenis"), loadGsap()]);
  const lenis = new Lenis({ lerp: 0.11, wheelMultiplier: 0.9 });
  lenis.on("scroll", ScrollTrigger.update);
  const tick = (time: number) => lenis.raf(time * 1000);
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);
  return () => {
    gsap.ticker.remove(tick);
    lenis.destroy();
  };
}
