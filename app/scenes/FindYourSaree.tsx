// S8 "Find your saree": a three-question quiz scored on the device, plus the Saree Swipe teaser.
import { lazy, Suspense, useState } from "react";
import { Link } from "react-router";
import { collections } from "@content/collections";
import { occasions, colourFamilies, budgets, suggest, type BudgetId, type ColourId } from "@content/quiz";
import type { Occasion } from "@content/collections";
import { colourOfHex } from "~/lib/colour";
import { coverFor } from "~/lib/images";
import { orderedStores, useLocation } from "~/lib/state";
import { Picture } from "~/components/Picture";
import { IconArrow, IconWhatsApp } from "~/components/Icons";
import { OpenBadge } from "~/components/StoreActions";
import { haptic } from "~/lib/haptics";
import { t } from "~/lib/i18n";

const SwipeDeck = lazy(() => import("~/components/SwipeDeck").then((m) => ({ default: m.SwipeDeck })));

export function FindYourSaree() {
  return (
    <section className="cv ivory-page relative overflow-hidden pb-20 pt-20" aria-labelledby="quiz-title" id="find">
      <div className="px-5">
        <p className="kicker">Find your saree</p>
        <h2 id="quiz-title" className="display mt-2 text-[clamp(2.4rem,11vw,5rem)]">
          Three taps to <em className="text-maroon">your match</em>
        </h2>
      </div>
      <Quiz />
      <div className="mt-20 px-5">
        <p className="kicker">Saree Swipe</p>
        <h2 className="display mt-2 text-[clamp(2.2rem,10vw,4.5rem)]">
          Swipe right on <em className="text-maroon">silk</em>
        </h2>
        <p className="mt-2 text-sm text-ink/70">Swipe right to save · left to skip · tap WhatsApp to ask</p>
        <div className="mt-6 rounded-[32px] bg-ink p-4 pb-6 text-ivory">
          <Suspense fallback={<div className="mx-auto aspect-[3/4.3] w-full max-w-[420px] rounded-[28px] bg-ink-2" />}>
            <SwipeDeck limit={3} />
          </Suspense>
          <div className="mt-4 text-center">
            <Link to="/discover" className="btn btn-gold">
              Keep swiping <IconArrow size={18} />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Quiz() {
  useLocation();
  const [step, setStep] = useState(0);
  const [occasion, setOccasion] = useState<Occasion | null>(null);
  const [colour, setColour] = useState<ColourId | null>(null);
  const [budget, setBudget] = useState<BudgetId | null>(null);
  const done = occasion && colour && budget;
  const results = done ? suggest({ occasion, colour, budget }, collections, colourOfHex).map((s) => collections.find((c) => c.slug === s)!) : [];
  const nearest = orderedStores()[0];
  const go = (n: number) => (haptic(6), setStep(n));

  const option = "flex min-h-16 w-full items-center justify-between rounded-2xl border border-ink/15 bg-white/50 px-5 text-left text-lg active:scale-[0.98] transition-transform";
  return (
    <div className="mt-8 px-5">
      <div className="mb-4 flex gap-1.5" aria-hidden="true">
        {[0, 1, 2].map((i) => (
          <span key={i} className={`h-1 flex-1 rounded-full transition-colors duration-500 ${i < step || done ? "bg-maroon" : "bg-ink/15"}`} />
        ))}
      </div>
        {!done && step === 0 && (
          <Step key="q1" title={t.quiz.q1}>
            <div className="grid gap-2.5">
              {occasions.map((o) => (
                <button key={o.id} className={option} onClick={() => (setOccasion(o.id), go(1))}>
                  <span>
                    <span className="block font-semibold">{o.label}</span>
                    <span className="block text-sm text-ink/60">{o.hint}</span>
                  </span>
                  <IconArrow className="text-maroon" />
                </button>
              ))}
            </div>
          </Step>
        )}
        {!done && step === 1 && (
          <Step key="q2" title={t.quiz.q2}>
            <div className="grid grid-cols-4 gap-3">
              {colourFamilies.map((c) => (
                <button key={c.id} onClick={() => (setColour(c.id), go(2))} className="flex flex-col items-center gap-1.5 active:scale-90 transition-transform" aria-label={c.label}>
                  <span className="h-14 w-14 rounded-full shadow-inner ring-1 ring-ink/10" style={{ background: `radial-gradient(circle at 30% 30%, ${c.hex}, color-mix(in oklab, ${c.hex} 65%, black))` }} />
                  <span className="text-[0.7rem] leading-tight text-ink/70">{c.label}</span>
                </button>
              ))}
            </div>
          </Step>
        )}
        {!done && step === 2 && (
          <Step key="q3" title={t.quiz.q3}>
            <div className="grid gap-2.5">
              {budgets.map((b) => (
                <button key={b.id} className={option} onClick={() => (setBudget(b.id), go(3))}>
                  <span className="font-semibold">{b.label}</span>
                  <IconArrow className="text-maroon" />
                </button>
              ))}
            </div>
            <p className="mt-3 text-xs text-ink/55">A guide only. Every saree is priced in store.</p>
          </Step>
        )}
        {done && (
          <div key="result" className="[animation:fade-in_400ms_both]">
            <h3 className="display text-3xl">{t.quiz.result}</h3>
            <ul className="mt-4 grid gap-3">
              {results.map((c, i) => (
                <li key={c.slug} className="unfold" style={{ ["--i" as string]: i }}>
                  <Link to={`/collections/${c.slug}`} className="flex items-center gap-4 overflow-hidden rounded-2xl bg-ink text-ivory">
                    <Picture id={coverFor(c)} sizes="120px" className="h-28 w-24 shrink-0" fallbackColours={c.colours} />
                    <span className="flex-1 py-3 pr-3">
                      <span className="kicker block !text-zari-text">0{i + 1}</span>
                      <span className="display block text-2xl leading-none">{c.name}</span>
                      <span className="mt-1 block text-xs text-ivory/70">{c.region}</span>
                    </span>
                    <IconArrow className="mr-4 text-zari" />
                  </Link>
                </li>
              ))}
            </ul>
            <p className="mt-5 text-sm">
              Nearest to you: <strong>{nearest.town}</strong> · <OpenBadge store={nearest} className="text-ink/70" />
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <a
                className="btn btn-wa"
                target="_blank"
                rel="noopener"
                href={`https://wa.me/?text=${encodeURIComponent(t.wa.quiz(results.map((r) => r.name).join(", "), `${typeof location !== "undefined" ? location.origin : ""}/collections/${results[0]?.slug ?? ""}`))}`}
              >
                <IconWhatsApp size={18} /> {t.quiz.share}
              </a>
              <button className="btn btn-ghost" onClick={() => (setOccasion(null), setColour(null), setBudget(null), setStep(0))}>
                {t.quiz.again}
              </button>
            </div>
          </div>
        )}
    </div>
  );
}

function Step({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="[animation:step-in_450ms_var(--ease-silk)_both]">
      <h3 className="display mb-4 text-3xl">{title}</h3>
      {children}
    </div>
  );
}
