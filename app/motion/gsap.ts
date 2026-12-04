// GSAP is loaded lazily (after first paint) so it never weighs on the initial route.
// Only the plugins the site uses are registered.
import { gsapEase } from "./tokens";

type GsapBundle = {
  gsap: typeof import("gsap").gsap;
  ScrollTrigger: typeof import("gsap/ScrollTrigger").ScrollTrigger;
  DrawSVGPlugin: typeof import("gsap/DrawSVGPlugin").DrawSVGPlugin;
  Flip: typeof import("gsap/Flip").Flip;
};

let promise: Promise<GsapBundle> | null = null;

export function loadGsap(): Promise<GsapBundle> {
  promise ??= Promise.all([
    import("gsap"),
    import("gsap/ScrollTrigger"),
    import("gsap/DrawSVGPlugin"),
    import("gsap/Flip"),
    import("gsap/CustomEase"),
  ]).then(([{ gsap }, { ScrollTrigger }, { DrawSVGPlugin }, { Flip }, { CustomEase }]) => {
    gsap.registerPlugin(ScrollTrigger, DrawSVGPlugin, Flip, CustomEase);
    CustomEase.create(gsapEase.silk, "0.22,1,0.36,1");
    CustomEase.create(gsapEase.drape, "0.65,0,0.35,1");
    CustomEase.create(gsapEase.thread, "0.33,0,0.15,1");
    ScrollTrigger.config({ ignoreMobileResize: true });
    return { gsap, ScrollTrigger, DrawSVGPlugin, Flip };
  });
  return promise;
}
