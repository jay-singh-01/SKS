// Lazy hydration for below-the-fold scenes. The prerendered HTML keeps the full scene (content is in
// the page from the first byte); in the browser, React leaves that server HTML dehydrated inside its
// <Suspense> boundary and only downloads + hydrates the scene when it comes within a screen of view.
// On client-side navigations (after the first hydration) scenes load immediately.
import { lazy, type ComponentType } from "react";

let hydrated = false;
export const markHydrated = () => {
  hydrated = true;
};

export function lazyScene<P extends object>(anchorId: string, load: () => Promise<ComponentType<P>>) {
  return lazy(async () => {
    if (typeof window !== "undefined" && !hydrated) {
      const el = document.getElementById(anchorId);
      if (el && "IntersectionObserver" in window) {
        await new Promise<void>((resolve) => {
          const io = new IntersectionObserver(
            (entries) => {
              if (entries.some((e) => e.isIntersecting)) {
                io.disconnect();
                resolve();
              }
            },
            { rootMargin: "100% 0px" },
          );
          io.observe(el);
        });
      }
    }
    return { default: await load() };
  });
}
