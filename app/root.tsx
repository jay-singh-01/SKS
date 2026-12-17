import { Suspense, ViewTransition, useEffect, useRef } from "react";
import { Links, Meta, Outlet, Scripts, ScrollRestoration, isRouteErrorResponse, useLocation, useMatches, type LinksFunction } from "react-router";
import "@fontsource-variable/anek-telugu";
import "@fontsource-variable/anek-kannada";
import "./styles/app.css";
import { site } from "@content/site";
import { currentFestival } from "@content/festivals";
import { TIER_SCRIPT, watchJank } from "./motion/tier";
import { startSmoothScroll } from "./motion/smooth";
import { SPLASH_CSS, splashHtml } from "./splash";
import { Header } from "./components/Header";
import { BottomBar } from "./components/BottomBar";
import { Footer } from "./components/Footer";
import { Sheets } from "./components/Sheets";
import { NavThread, ScrollThread } from "./components/Progress";
import { PullToRefresh } from "./components/PullToRefresh";
import { setAccent } from "./lib/state";
import { markHydrated } from "./lib/lazyScene";
import { guardWhatsAppTaps } from "./lib/links";
import type { Route } from "./+types/root";

export const links: LinksFunction = () => [
  { rel: "preload", href: "/fonts/bodoni-roman.woff2", as: "font", type: "font/woff2", crossOrigin: "anonymous" },
  { rel: "manifest", href: "/manifest.webmanifest" },
  { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
  { rel: "apple-touch-icon", href: "/icons/apple-touch-icon.png" },
];

export function Layout({ children }: { children: React.ReactNode }) {
  // The full "Unveiling" splash belongs to the home page; other pages get the short version. Fixed at first
  // render so client-side navigation never changes (or replays) the splash markup.
  const { pathname } = useLocation();
  const variant = useRef<"full" | "mini">(pathname === "/" ? "full" : "mini").current;
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <meta name="theme-color" content="#22051b" />
        <meta name="color-scheme" content="dark" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <meta name="apple-mobile-web-app-title" content={site.brandName} />
        <script dangerouslySetInnerHTML={{ __html: TIER_SCRIPT }} />
        <style dangerouslySetInnerHTML={{ __html: SPLASH_CSS }} />
        <Meta />
        <Links />
        <StartupImages />
      </head>
      <body>
        <div suppressHydrationWarning dangerouslySetInnerHTML={{ __html: splashHtml(variant) }} />
        <a href="#main" className="sr-only z-[200] rounded-full bg-zari px-4 py-3 font-semibold text-ink focus:not-sr-only focus:fixed focus:left-3 focus:top-3">
          Skip to content
        </a>
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  const matches = useMatches();
  const bare = matches.some((m) => (m.handle as { bare?: boolean } | undefined)?.bare);
  // The pallu wipe plays only when the page actually changes. Suspense reveals (lazy scenes hydrating)
  // would otherwise trigger it too, drawing a transition snapshot over the splash on first load.
  const { pathname } = useLocation();
  const committedPath = useRef(pathname);
  const pageChange = committedPath.current !== pathname;
  useEffect(() => {
    committedPath.current = pathname;
  }, [pathname]);

  useEffect(() => {
    markHydrated();
    const unguard = guardWhatsAppTaps();
    const f = currentFestival();
    if (f) setAccent(f.accent);
    watchJank();
    let stop = () => {};
    startSmoothScroll().then((s) => (stop = s));
    // Gold ripple from the tap point on every button.
    const onDown = (e: PointerEvent) => {
      const el = (e.target as HTMLElement).closest<HTMLElement>(".btn");
      if (!el) return;
      const r = el.getBoundingClientRect();
      const s = document.createElement("span");
      const size = Math.max(r.width, r.height) * 2.2;
      s.className = "ripple";
      s.style.cssText = `left:${e.clientX - r.left}px;top:${e.clientY - r.top}px;width:${size}px;height:${size}px`;
      el.appendChild(s);
      setTimeout(() => s.remove(), 600);
    };
    addEventListener("pointerdown", onDown, { passive: true });
    if ("serviceWorker" in navigator && import.meta.env.PROD) navigator.serviceWorker.register("/sw.js").catch(() => {});
    return () => {
      removeEventListener("pointerdown", onDown);
      unguard();
      stop();
    };
  }, []);

  return (
    <>
      <ScrollThread />
      <NavThread />
      {!bare && <Header />}
      <ViewTransition default={pageChange ? "pallu" : "none"}>
        <main id="main">
          <Outlet />
        </main>
      </ViewTransition>
      {!bare && (
        <Suspense fallback={null}>
          <Footer />
        </Suspense>
      )}
      {!bare && <BottomBar />}
      <Sheets />
      <PullToRefresh />
      <div className="grain" aria-hidden="true" />
    </>
  );
}

function StartupImages() {
  // iOS needs apple-touch-startup-image per device size, or it shows a white screen when launched from the Home Screen.
  const sizes: [number, number, number][] = [
    [430, 932, 3], [393, 852, 3], [390, 844, 3], [428, 926, 3], [375, 812, 3], [414, 896, 2], [375, 667, 2], [440, 956, 3], [402, 874, 3],
  ];
  return (
    <>
      {sizes.map(([w, h, r]) => (
        <link
          key={`${w}x${h}`}
          rel="apple-touch-startup-image"
          href={`/icons/startup-${w * r}x${h * r}.png`}
          media={`(device-width: ${w}px) and (device-height: ${h}px) and (-webkit-device-pixel-ratio: ${r}) and (orientation: portrait)`}
        />
      ))}
    </>
  );
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  const notFound = isRouteErrorResponse(error) && error.status === 404;
  return (
    <main className="grid min-h-dvh place-items-center px-6 text-center">
      <div>
        <p className="kicker">{notFound ? "404" : "Something went wrong"}</p>
        <h1 className="display mt-3 text-5xl">{notFound ? "This thread came loose." : "A knot in the thread."}</h1>
        <p className="mt-4 text-ivory-dim">{notFound ? "The page you wanted isn't here." : "Please try again."}</p>
        <a href="/" className="btn btn-gold mt-8">
          Back to the silk
        </a>
      </div>
    </main>
  );
}
