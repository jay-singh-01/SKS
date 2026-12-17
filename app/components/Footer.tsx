// Footer: all five stores, brands we carry, care links, and social icons only if configured.
import { Link } from "react-router";
import { stores } from "@content/stores";
import { site } from "@content/site";
import { suppliers } from "@content/suppliers";
import { promise } from "@content/promise";
import { directionsUrl, displayPhone, mapsPlaceUrl } from "~/lib/links";
import { hoursTable } from "~/lib/hours";
import { t } from "~/lib/i18n";
import { Monogram } from "./Monogram";
import { TempleBorder } from "./Ornaments";

export function BrandsRibbon({ className = "" }: { className?: string }) {
  const names = suppliers.map((s) => s.name);
  const row = [...names, ...names];
  return (
    <div className={`overflow-hidden border-y border-zari/25 py-4 ${className}`} aria-label={t.footer.brands}>
      <ul className="flex w-max gap-10 whitespace-nowrap [animation:marquee_38s_linear_infinite]">
        {row.map((n, i) => (
          <li key={i} aria-hidden={i >= names.length} className="display flex items-center gap-10 text-2xl italic text-ivory/80">
            {n}
            <span className="text-zari">✦</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Footer() {
  const social = Object.entries(site.social).filter(([, v]) => v);
  return (
    <footer className="field field-rani relative pb-[calc(6.5rem+var(--safe-bottom))] pt-6 [content-visibility:auto] [contain-intrinsic-size:auto_1400px]">
      <TempleBorder />
      <div className="px-5 pt-10">
        <p className="kicker">{t.footer.brands}</p>
      </div>
      <BrandsRibbon className="mt-3" />
      <div className="grid gap-8 px-5 pt-10 sm:grid-cols-2 lg:grid-cols-5">
        {stores.map((s) => {
          const hours = hoursTable(s);
          return (
            <section key={s.id} aria-labelledby={`f-${s.id}`}>
              <h3 id={`f-${s.id}`} className="display text-3xl">
                <Link to={`/stores/${s.id}`}>{s.town}</Link>
              </h3>
              <p className="text-sm text-zari-text">{s.signageName}</p>
              <p className="mt-2 text-sm leading-relaxed text-ivory-dim">{s.address}</p>
              {hours && <p className="mt-1 text-sm text-ivory-dim">{summariseHours(hours)}</p>}
              {s.phone && (
                <a className="mt-1 inline-block min-h-11 py-2.5 text-sm text-ivory underline decoration-zari/50 underline-offset-4" href={`tel:${s.phone}`}>
                  {displayPhone(s.phone)}
                </a>
              )}
              <div className="flex gap-4 text-sm">
                <a className="inline-block min-h-11 py-2.5 text-zari-text underline decoration-zari/40 underline-offset-4" href={mapsPlaceUrl(s)} target="_blank" rel="noopener">
                  Google Maps
                </a>
                <a className="inline-block min-h-11 py-2.5 text-zari-text underline decoration-zari/40 underline-offset-4" href={directionsUrl(s)} target="_blank" rel="noopener">
                  Directions
                </a>
              </div>
            </section>
          );
        })}
      </div>
      <div className="mt-12 flex flex-col items-center gap-4 px-5 text-center">
        <Monogram className="h-14 w-14 text-zari" />
        <p className="display text-2xl italic">{site.tagline}</p>
        <nav className="flex flex-wrap justify-center gap-x-5 text-sm text-ivory-dim" aria-label="Footer">
          <Link className="min-h-11 py-2.5" to="/care">Saree care</Link>
          <Link className="min-h-11 py-2.5" to="/care#before-you-buy">Before you buy</Link>
          {promise && <Link className="min-h-11 py-2.5" to="/care#promise">{promise.title}</Link>}
          <Link className="min-h-11 py-2.5" to="/about">Our story</Link>
          <Link className="min-h-11 py-2.5" to="/visit">Plan your visit</Link>
        </nav>
        {social.length > 0 && (
          <ul className="flex gap-4">
            {social.map(([k, v]) => (
              <li key={k}>
                <a href={v} className="text-sm capitalize text-zari-text" target="_blank" rel="noopener">{k}</a>
              </li>
            ))}
          </ul>
        )}
        <p className="max-w-md text-xs text-ivory-dim/70">
          Catalogue images are from the brands we carry; colours may vary, see each saree in store. Mood photographs via Unsplash.
          © {new Date().getFullYear()} {site.brandName}.
        </p>
      </div>
    </footer>
  );
}

function summariseHours(rows: { day: string; text: string }[]) {
  const same = rows.every((r) => r.text === rows[0].text);
  if (same) return `Every day, ${rows[0].text}`;
  const weekday = rows.slice(0, 6).every((r) => r.text === rows[0].text);
  return weekday ? `Mon–Sat ${rows[0].text} · Sun ${rows[6].text}` : rows.map((r) => `${r.day.slice(0, 3)} ${r.text}`).join(" · ");
}
