// Lenis smooth wheel scrolling on desktop only. Touch devices keep native momentum scrolling.
import { reducedMotion } from "./tier";

export async function startSmoothScroll() {
  if (reducedMotion() || matchMedia("(pointer: coarse)").matches) return () => {};
  const { default: Lenis } = await import("lenis");
  const lenis = new Lenis({ lerp: 0.11, wheelMultiplier: 0.9, autoRaf: true });
  return () => lenis.destroy();
}
