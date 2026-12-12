import { startTransition, StrictMode } from "react";
import { hydrateRoot } from "react-dom/client";
import { HydratedRouter } from "react-router/dom";

// During the full splash the gold line drawing runs on the main thread, so hydration waits until the drawing
// is done (or the visitor taps to skip). The page underneath is already rendered HTML; nothing is lost.
function whenSplashAllows(): Promise<void> {
  const html = document.documentElement;
  const full = html.dataset.splash === "first" && document.getElementById("splash")?.classList.contains("full");
  if (!full) return Promise.resolve();
  return new Promise((resolve) => {
    const done = () => {
      obs.disconnect();
      clearTimeout(timer);
      resolve();
    };
    const timer = setTimeout(done, Math.max(0, 3300 - performance.now()));
    const obs = new MutationObserver(() => html.dataset.splash !== "first" && done());
    obs.observe(html, { attributes: true, attributeFilter: ["data-splash"] });
  });
}

whenSplashAllows().then(() =>
  startTransition(() => {
    hydrateRoot(
      document,
      <StrictMode>
        <HydratedRouter />
      </StrictMode>,
    );
  }),
);
