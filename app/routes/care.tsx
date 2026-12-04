import { site } from "@content/site";
import { promise } from "@content/promise";
import { PageHead } from "~/components/PageHead";
import { TempleBorder } from "~/components/Ornaments";
import { breadcrumbs, jsonLd, seo } from "~/lib/seo";
import type { Route } from "./+types/care";

export const meta: Route.MetaFunction = () => [
  ...seo({ title: `Saree care & before you buy · ${site.brandName}`, description: "How to care for silk, soft silk, cotton, zari and embellished sarees, and the questions worth asking before you buy.", path: "/care" }),
  jsonLd(breadcrumbs([["Care", "/care"]])),
];

const CARE: [string, string[]][] = [
  ["Pure silk & pattu", ["Dry-clean for the first few washes, then dry-clean or gently hand-wash in cold water with a mild silk shampoo.", "Never wring. Roll in a towel to remove water and dry in shade.", "Iron on low heat with a cotton cloth between the iron and the silk."]],
  ["Zari", ["Store sarees wrapped in muslin or soft cotton, never plastic.", "Refold every two to three months so the zari doesn't crack along the folds.", "Keep perfume, deodorant and naphthalene balls away from the zari."]],
  ["Soft silk & art silk", ["Gentle hand-wash in cold water, separately the first time.", "Dry in shade; strong sun fades bright colours."]],
  ["Cotton & handloom", ["Soak in cold salted water before the first wash to help set the colour.", "Wash dark colours separately, dry inside out in shade, and starch lightly if you like a crisp drape."]],
  ["Embellished & designer", ["Dry-clean only.", "Store flat or on a padded hanger in a cloth bag so stones and sequins don't snag."]],
];

const BEFORE = [
  "Ask what the saree is made of (pure silk, silk-cotton, soft silk or a blend), and how to wash it.",
  "Ask whether the colour is fast. Rub a hidden corner with a damp white cloth to check.",
  "For silk and handloom, ask about the Silk Mark or Handloom Mark where it applies.",
  "Check the length, and whether the blouse piece is included.",
  "Ask about the exchange terms and have them written on the bill. Keep the bill safe.",
];

export default function Care() {
  return (
    <>
      <PageHead kicker="Care & before you buy" title={<>Silk that <em className="text-zari-text">lasts</em></>} intro="A good saree can last a lifetime and be passed down. Here's how to look after it." />
      <section className="grid gap-4 px-5 pb-10 md:grid-cols-2">
        {CARE.map(([title, points]) => (
          <article key={title} className="reveal rounded-3xl border border-ivory/10 bg-ink-2 p-5">
            <h2 className="display text-3xl">{title}</h2>
            <ul className="mt-3 space-y-2 text-ivory/85">
              {points.map((p) => (
                <li key={p} className="flex gap-3"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-zari" />{p}</li>
              ))}
            </ul>
          </article>
        ))}
      </section>
      <TempleBorder />
      <section id="before-you-buy" className="ivory-page px-5 py-14">
        <p className="kicker">Before you buy</p>
        <h2 className="display mt-2 text-5xl">Five questions worth asking</h2>
        <ol className="mt-6 space-y-4">
          {BEFORE.map((b, i) => (
            <li key={b} className="flex gap-4 text-lg">
              <span className="display text-3xl text-maroon">{i + 1}</span>
              <span className="pt-1">{b}</span>
            </li>
          ))}
        </ol>
      </section>
      {promise ? (
        <section id="promise" className="px-5 py-14">
          <h2 className="display text-4xl">{promise.title}</h2>
          <ul className="mt-4 space-y-2">{promise.points.map((p) => <li key={p}>{p}</li>)}</ul>
        </section>
      ) : (
        import.meta.env.DEV && <p className="px-5 py-8 text-sm text-manjal">TODO (owner): add your exchange and care promise in content/promise.ts</p>
      )}
    </>
  );
}
