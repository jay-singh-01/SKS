// Mobile bottom action bar: Nearest · Call · WhatsApp · My trunk.
// Appears after the hero, hides on scroll down, returns on scroll up.
import { useEffect, useState } from "react";
import { Link, useLocation as useRoute } from "react-router";
import { orderedStores, useLocation, useTrunk } from "~/lib/state";
import { askLink, telUrl } from "~/lib/links";
import { t } from "~/lib/i18n";
import { haptic } from "~/lib/haptics";
import { IconCompass, IconPhone, IconTrunk, IconWhatsApp, IconDirections } from "./Icons";
import { openPicker } from "./Sheets";

export function BottomBar() {
  const [visible, setVisible] = useState(false);
  const route = useRoute();
  const trunk = useTrunk();
  useLocation();

  useEffect(() => {
    let last = scrollY;
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const y = scrollY;
        const pastHero = route.pathname !== "/" || y > innerHeight * 0.75;
        setVisible(pastHero && (y < last || y < 120));
        last = y;
      });
    };
    onScroll();
    addEventListener("scroll", onScroll, { passive: true });
    return () => removeEventListener("scroll", onScroll);
  }, [route.pathname]);

  const list = orderedStores();
  const caller = list.find((s) => s.phone);
  const ask = askLink(undefined, list, t.wa.general(list[0].town));

  const item = "flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 text-[0.7rem] font-medium tracking-wide text-ivory active:scale-95 transition-transform";
  return (
    <nav
      aria-label="Quick actions"
      className={`fixed inset-x-3 bottom-[calc(0.75rem+var(--safe-bottom))] z-40 flex rounded-2xl border border-zari/30 bg-ink/80 px-1 shadow-[0_10px_40px_rgb(0_0_0/0.55)] backdrop-blur-xl transition-transform duration-300 ease-[var(--ease-silk)] md:hidden ${visible ? "translate-y-0" : "translate-y-[140%]"}`}
    >
      <button className={item} onClick={openPicker}>
        <IconCompass className="text-zari" /> {t.bar.nearest}
      </button>
      {caller && (
        <a className={item} href={telUrl(caller)} onClick={() => haptic()}>
          <IconPhone className="text-zari" /> {t.bar.call}
        </a>
      )}
      <a className={item} href={ask.href} target={ask.kind === "tel" ? undefined : "_blank"} rel="noopener" onClick={() => haptic()}>
        {ask.kind === "wa" ? <IconWhatsApp className="text-[#3ddc84]" /> : <IconDirections className="text-zari" />}
        {ask.kind === "wa" ? t.bar.whatsapp : t.bar.directions}
      </a>
      <Link className={`${item} relative`} to="/shortlist">
        <span className="relative">
          <IconTrunk className="text-zari" />
          {trunk.length > 0 && <span className="absolute -right-2 -top-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-zari px-1 text-[0.6rem] font-bold text-ink">{trunk.length}</span>}
        </span>
        {t.bar.trunk}
      </Link>
    </nav>
  );
}
