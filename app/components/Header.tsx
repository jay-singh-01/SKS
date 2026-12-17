// Header: monogram (long-press draws a kolam), trunk count and a full-screen editorial menu.
import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation as useRoute } from "react-router";
import { site } from "@content/site";
import { useTrunk } from "~/lib/state";
import { t } from "~/lib/i18n";
import { Monogram } from "./Monogram";
import { IconClose, IconMenu, IconTrunk } from "./Icons";
import { Kolam } from "./Ornaments";
import { openPicker } from "./Sheets";

const NAV: [string, string, string][] = [
  ["/", t.nav.home, "01"],
  ["/stores", t.nav.stores, "02"],
  ["/collections", t.nav.collections, "03"],
  ["/bridal", t.nav.bridal, "04"],
  ["/discover", "Saree Swipe", "05"],
  ["/visit", t.nav.visit, "06"],
  ["/shortlist", t.nav.trunk, "07"],
  ["/care", "Care & before you buy", "08"],
  ["/about", t.nav.about, "09"],
];

export function Header() {
  const [open, setOpen] = useState(false);
  const [kolam, setKolam] = useState(false);
  const trunk = useTrunk();
  const route = useRoute();
  const press = useRef<number>(0);
  useEffect(() => setOpen(false), [route.pathname]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [open]);
  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
  }, [open]);

  return (
    <>
      <header className="pointer-events-none fixed inset-x-0 top-0 z-50 flex items-center justify-between px-4 pt-[max(0.75rem,env(safe-area-inset-top))]">
        <Link
          to="/"
          className="pointer-events-auto flex items-center gap-2 rounded-full bg-ink/45 py-1.5 pl-1.5 pr-3.5 text-zari backdrop-blur-md"
          aria-label={`${site.brandName}, home`}
          onPointerDown={() => (press.current = window.setTimeout(() => setKolam(true), 650))}
          onPointerUp={() => clearTimeout(press.current)}
          onPointerLeave={() => clearTimeout(press.current)}
          onContextMenu={(e) => e.preventDefault()}
        >
          <Monogram className="h-8 w-8" title="" />
          <span className="display text-[1.05rem] tracking-tight text-ivory">{site.brandName}</span>
        </Link>
        <div className="pointer-events-auto flex items-center gap-2">
          <Link to="/shortlist" className="relative grid h-11 w-11 place-items-center rounded-full bg-ink/45 text-ivory backdrop-blur-md" aria-label={`${t.nav.trunk}, ${trunk.length} ${t.trunk.saved}`}>
            <IconTrunk />
            {trunk.length > 0 && (
              <span key={trunk.length} className="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-zari px-1 text-[0.7rem] font-bold text-ink [animation:fade-in_300ms]">
                {trunk.length}
              </span>
            )}
          </Link>
          <button onClick={() => setOpen(true)} className="grid h-11 w-11 place-items-center rounded-full bg-ink/45 text-ivory backdrop-blur-md" aria-label="Open menu" aria-expanded={open}>
            <IconMenu />
          </button>
        </div>
      </header>

      <nav className="menu fixed inset-0 z-[80] overflow-y-auto bg-ink" data-open={open || undefined} inert={!open} aria-label="Main" aria-hidden={!open}>
            <div className="checks pointer-events-none absolute inset-0 opacity-40" />
            <div className="relative flex items-center justify-between px-4 pt-[max(0.75rem,env(safe-area-inset-top))]">
              <Monogram className="h-10 w-10 text-zari" />
              <button onClick={() => setOpen(false)} className="grid h-11 w-11 place-items-center rounded-full border border-zari/40 text-ivory" aria-label="Close menu">
                <IconClose />
              </button>
            </div>
            <ul className="relative px-6 pb-10 pt-6">
              {NAV.map(([to, label, n], i) => (
                <li key={to} style={{ ["--i" as string]: i }}>
                  <NavLink
                    to={to}
                    end={to === "/"}
                    className={({ isActive }) => `group flex items-baseline gap-4 border-b border-ivory/10 py-3 ${isActive ? "text-zari-text" : "text-ivory"}`}
                  >
                    <span className="text-xs tabular-nums text-zari/70">{n}</span>
                    <span className="display text-[2.6rem] italic leading-none transition-transform duration-300 group-active:translate-x-2">{label}</span>
                  </NavLink>
                </li>
              ))}
            </ul>
            <div className="relative px-6 pb-[calc(2rem+var(--safe-bottom))]">
              <button className="btn btn-gold w-full" onClick={() => (setOpen(false), openPicker())}>
                {t.hero.cta}
              </button>
            </div>
      </nav>

      {kolam && (
        <button className="fixed inset-0 z-[90] grid place-items-center bg-ink/85 backdrop-blur-sm" onClick={() => setKolam(false)} aria-label="Close kolam">
          <Kolam className="h-[70vmin] w-[70vmin] text-zari" draw size={7} />
        </button>
      )}
    </>
  );
}
