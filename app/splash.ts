// S0 Splash, "The Unveiling". Inline HTML + CSS only, painted before any JavaScript, over the page that is
// already rendering underneath (position: fixed, zero layout shift). JS hydration waits for the drawing.
//
// Full version (first visit to the home page, ~8 s):
//   0.0–0.9  a single zari thread drops through the dark
//   0.7–3.3  the hero woman draws herself in gold line, stroke by stroke (silhouette, then folds, then detail)
//   3.35–4.9 she comes alive: the real photograph floods in through the drawing from her face outwards
//   3.8–6.4  a silk ribbon flows across her; gold dust drifts up
//   4.4–6.0  "Shobha" rises letter by letter in the brand serif, then SAREES, స్వాగతం and the tagline
//   6.5–8.05 a zari-bordered pallu sweeps across the screen and pulls away, revealing the same woman as the hero
// Short version (~2.7 s; reloads, deep links, low-end phones): the wordmark rises, then the pallu sweep.
// Reduced motion or no JavaScript: no splash. Tap anywhere to skip.
import art from "./generated/splash.json";
import manifest from "./generated/images.json";

type Glyph = { d: string; x: number };
type Word = { w: number; scale: number; glyphs: Glyph[]; ascent: number; descent: number };
const shobha = art.shobha as Word;
const sarees = art.sarees as Word;
const fig = art.figure as { w: number; h: number; layers: { sw: number; paths: string[] }[] };

const LAYER_TIMING = [
  { start: 0.7, stagger: 0.12, dur: 1.5 },
  { start: 1.5, stagger: 0.08, dur: 1.25 },
  { start: 2.2, stagger: 0.06, dur: 1.05 },
];

function glyphPath(w: Word, g: Glyph) {
  return `<path transform="translate(${g.x} 0) scale(${w.scale} ${-w.scale})" d="${g.d}"/>`;
}
const viewBox = (w: Word) => `0 ${-w.ascent} ${w.w} ${w.ascent + w.descent}`;

function figureSvg() {
  return `<svg class="fig" viewBox="0 0 ${fig.w} ${fig.h}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${fig.layers
    .map((l, li) =>
      l.paths
        .map((d, pi) => {
          const t = LAYER_TIMING[li];
          return `<path d="${d}" pathLength="1" stroke-width="${l.sw}" style="animation-delay:${(t.start + pi * t.stagger).toFixed(2)}s;animation-duration:${t.dur}s"/>`;
        })
        .join(""),
    )
    .join("")}</svg>`;
}

function photo() {
  const m = (manifest as Record<string, { widths: number[] }>).hero;
  if (!m) return "";
  const set = (ext: string) => m.widths.map((w) => `/img/hero-${w}.${ext} ${w}w`).join(", ");
  return `<picture class="photo"><source type="image/avif" srcset="${set("avif")}" sizes="100vw"><source type="image/webp" srcset="${set("webp")}" sizes="100vw"><img src="/img/hero-768.jpg" alt="" decoding="async"></picture>`;
}

// Seeded positions for the gold dust, so server and client markup are identical.
const DUST = Array.from({ length: 18 }, (_, i) => {
  const r = (n: number) => (Math.sin(i * 97.13 + n * 13.7) + 1) / 2;
  return { x: Math.round(8 + r(1) * 84), y: Math.round(35 + r(2) * 60), s: (1.5 + r(3) * 3).toFixed(1), d: (3.6 + r(4) * 2.4).toFixed(2), t: (3 + r(5) * 3).toFixed(2) };
});

// The pallu that sweeps across at the end: kumkum silk with buttas, a broad zari border and a fringe edge.
const PALLU = `<svg class="pallu" viewBox="0 0 1600 1000" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="sp-silk" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#5a0f1e"/><stop offset=".22" stop-color="#b3122e"/><stop offset=".5" stop-color="#7a1426"/><stop offset=".78" stop-color="#b3122e"/><stop offset="1" stop-color="#5a0f1e"/></linearGradient><linearGradient id="sp-zari" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a6a26"/><stop offset=".5" stop-color="#f0d58e"/><stop offset="1" stop-color="#b98f37"/></linearGradient><pattern id="sp-butta" width="70" height="70" patternUnits="userSpaceOnUse"><path d="M35 14c9 0 13 7 11 15s-11 10-11 18c-6-4-9-11-6-19s2-14 6-14z" fill="#e2c47a" fill-opacity=".22"/></pattern></defs><path d="M140 0H1600V1000H40C90 820 20 700 70 520S30 220 140 0Z" fill="url(#sp-silk)"/><path d="M140 0H1600V1000H40C90 820 20 700 70 520S30 220 140 0Z" fill="url(#sp-butta)"/><path d="M140 0C30 220 120 300 70 520S90 820 40 1000H170C220 820 150 700 200 520S160 220 270 0Z" fill="url(#sp-zari)"/><path d="M190 0C80 220 170 300 120 520S140 820 90 1000" fill="none" stroke="#5a0f1e" stroke-width="5" stroke-dasharray="16 10"/><path d="M300 0C190 220 280 300 230 520S250 820 200 1000" fill="none" stroke="#e2c47a" stroke-width="3"/><path d="M330 0C220 220 310 300 260 520S280 820 230 1000" fill="none" stroke="#e2c47a" stroke-width="1.2" stroke-opacity=".7"/></svg>`;

export const SPLASH_CSS = `
#splash{position:fixed;inset:0;z-index:100;display:none;overflow:hidden;background:#120b08;pointer-events:auto;-webkit-tap-highlight-color:transparent}
html[data-splash=first] #splash,html[data-splash=return] #splash{display:block}
#splash .stage{position:absolute;inset:0}
#splash .ink{position:absolute;inset:0;background:radial-gradient(90% 60% at 50% 38%,#2b130d 0%,#120b08 65%)}
#splash .thread{position:absolute;left:50%;top:0;width:1px;height:30%;background:linear-gradient(#c9a44c00,#e9cd84);transform-origin:top;transform:scaleY(0);opacity:0}
#splash .thread i{position:absolute;left:-3px;bottom:-3px;width:7px;height:7px;border-radius:50%;background:#f7e6b0;box-shadow:0 0 14px 4px #e9cd84}
#splash .fig{position:absolute;inset:0;width:100%;height:100%}
#splash .fig path{fill:none;stroke:#e2c47a;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:1;stroke-dashoffset:1;vector-effect:non-scaling-stroke}
#splash .photo{position:absolute;inset:0;display:block;clip-path:circle(0% at 46% 24%)}
#splash .photo img{width:100%;height:100%;object-fit:cover;object-position:50% 22%;display:block}
#splash .ribbon{position:absolute;inset:0;width:100%;height:100%;opacity:0;mix-blend-mode:screen}
#splash .ribbon path{fill:none;stroke-linecap:round;stroke-dasharray:1;stroke-dashoffset:1}
#splash .dust i{position:absolute;border-radius:50%;background:#f7e6b0;box-shadow:0 0 8px 2px #e9cd8499;opacity:0}
#splash .veil{position:absolute;inset:0;background:linear-gradient(180deg,#120b0800 38%,#120b08bb 66%,#120b08 100%);opacity:0}
#splash .mark{position:absolute;left:0;right:0;bottom:calc(9% + env(safe-area-inset-bottom,0px));display:flex;flex-direction:column;align-items:center;text-align:center}
#splash .shobha{width:min(66vw,360px);overflow:visible}
#splash .shobha path{fill:#f7f1e3}
#splash .g{opacity:0;transform:translateY(45%);transform-box:fill-box}
#splash .sarees{width:min(32vw,160px);margin-top:6px;overflow:visible;opacity:0}
#splash .sarees path{fill:#e2c47a}
#splash .sg{margin-top:16px;height:22px;width:150px;opacity:0;background:#e2c47a;-webkit-mask:url(/sg/swagatamTe.svg) left center/contain no-repeat,url(/sg/swagataKn.svg) right center/contain no-repeat;mask:url(/sg/swagatamTe.svg) left center/contain no-repeat,url(/sg/swagataKn.svg) right center/contain no-repeat}
#splash .tag{margin-top:12px;font:500 10px/1.4 system-ui,sans-serif;letter-spacing:.34em;color:#d9cfba;opacity:0}
#splash .skip{position:absolute;right:16px;top:calc(14px + env(safe-area-inset-top,0px));font:500 10px system-ui,sans-serif;letter-spacing:.28em;color:#f7f1e3aa;border:1px solid #c9a44c55;border-radius:99px;padding:7px 12px;opacity:0}
#splash .pallu{position:absolute;top:-10%;left:0;width:260%;height:120%;transform:translateX(105%) skewX(-8deg);will-change:transform}

html[data-splash=first] #splash.full .thread{animation:sp-drop .9s cubic-bezier(.33,0,.15,1) forwards,sp-out .5s 1.05s ease-in forwards}
html[data-splash=first] #splash.full .fig{animation:sp-glow .9s 3.2s ease-out,sp-fadeto .9s 4.1s ease-in forwards}
html[data-splash=first] #splash.full .fig path{animation-name:sp-draw;animation-timing-function:cubic-bezier(.33,0,.15,1);animation-fill-mode:forwards}
html[data-splash=first] #splash.full .photo{animation:sp-reveal 1.5s 3.35s cubic-bezier(.65,0,.35,1) forwards}
html[data-splash=first] #splash.full .photo img{animation:sp-breathe 4.6s 3.35s ease-out both}
html[data-splash=first] #splash.full .ribbon{animation:sp-in .5s 3.8s forwards}
html[data-splash=first] #splash.full .ribbon path{animation:sp-flow 2.6s 3.8s cubic-bezier(.33,0,.15,1) forwards}
html[data-splash=first] #splash.full .ribbon path+path{animation-delay:4.05s}
html[data-splash=first] #splash.full .dust i{animation:sp-dust var(--d) var(--t) ease-out forwards}
html[data-splash=first] #splash.full .veil{animation:sp-in .8s 4.2s forwards}
html[data-splash=first] #splash.full .g{animation:sp-rise .9s calc(4.4s + var(--i) * .08s) cubic-bezier(.22,1,.36,1) forwards}
html[data-splash=first] #splash.full .sarees{animation:sp-wm 1s 5s cubic-bezier(.22,1,.36,1) forwards}
html[data-splash=first] #splash.full .sg{animation:sp-up .8s 5.35s cubic-bezier(.22,1,.36,1) forwards}
html[data-splash=first] #splash.full .tag{animation:sp-up .8s 5.6s cubic-bezier(.22,1,.36,1) forwards}
html[data-splash=first] #splash.full .skip{animation:sp-in .6s 1.2s forwards}
html[data-splash=first] #splash.full .stage{animation:sp-hide 0s 7.25s forwards}
html[data-splash=first] #splash.full .pallu{animation:sp-sweep 1.55s 6.5s cubic-bezier(.65,0,.35,1) forwards}
html[data-splash=first] #splash.full{animation:sp-bgoff 0s 7.25s forwards,sp-off 0s 8.05s forwards}

html[data-splash=return] #splash .fig,html[data-splash=return] #splash .photo,html[data-splash=return] #splash .ribbon,html[data-splash=return] #splash .dust,html[data-splash=return] #splash .thread,html[data-splash=return] #splash .veil,html[data-splash=return] #splash .sg,html[data-splash=return] #splash .tag{display:none}
html[data-splash=return] #splash .mark,#splash.mini .mark{bottom:auto;top:50%;transform:translateY(-50%)}
html[data-splash=return] #splash .g,html[data-splash=first] #splash.mini .g{animation:sp-rise .7s calc(.15s + var(--i) * .06s) cubic-bezier(.22,1,.36,1) forwards}
html[data-splash=return] #splash .sarees,html[data-splash=first] #splash.mini .sarees{animation:sp-wm .8s .55s cubic-bezier(.22,1,.36,1) forwards}
html[data-splash=return] #splash .stage,html[data-splash=first] #splash.mini .stage{animation:sp-hide 0s 2s forwards}
html[data-splash=return] #splash .pallu,html[data-splash=first] #splash.mini .pallu{animation:sp-sweep 1.3s 1.35s cubic-bezier(.65,0,.35,1) forwards}
html[data-splash=return] #splash,html[data-splash=first] #splash.mini{animation:sp-bgoff 0s 2s forwards,sp-off 0s 2.7s forwards}

html[data-splash=skipped] #splash{display:block;animation:sp-gone .35s ease-in forwards}
@keyframes sp-drop{from{transform:scaleY(0);opacity:1}to{transform:scaleY(1);opacity:1}}
@keyframes sp-draw{to{stroke-dashoffset:0}}
@keyframes sp-in{to{opacity:1}}
@keyframes sp-out{to{opacity:0}}
@keyframes sp-fadeto{to{opacity:.14}}
@keyframes sp-glow{50%{filter:drop-shadow(0 0 10px #f0d58e)}}
@keyframes sp-reveal{to{clip-path:circle(150% at 46% 24%)}}
@keyframes sp-breathe{from{transform:scale(1.08)}to{transform:scale(1)}}
@keyframes sp-flow{to{stroke-dashoffset:-1}}
@keyframes sp-dust{0%{opacity:0;transform:translateY(0)}20%{opacity:1}100%{opacity:0;transform:translateY(-120px)}}
@keyframes sp-rise{to{opacity:1;transform:none}}
@keyframes sp-wm{from{opacity:0;transform:scaleX(1.25)}to{opacity:1;transform:none}}
@keyframes sp-up{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
@keyframes sp-hide{to{visibility:hidden}}
@keyframes sp-sweep{from{transform:translateX(105%) skewX(-8deg)}to{transform:translateX(-105%) skewX(-8deg)}}
@keyframes sp-bgoff{to{background:transparent}}
@keyframes sp-off{to{visibility:hidden;pointer-events:none}}
@keyframes sp-gone{to{opacity:0;visibility:hidden;pointer-events:none}}
@media (prefers-reduced-motion:reduce){#splash{display:none!important}}
`;

const MARK = `<div class="mark"><svg class="shobha" viewBox="${viewBox(shobha)}" aria-hidden="true">${shobha.glyphs
  .map((g, i) => `<g class="g" style="--i:${i}">${glyphPath(shobha, g)}</g>`)
  .join("")}</svg><svg class="sarees" viewBox="${viewBox(sarees)}" aria-hidden="true">${sarees.glyphs.map((g) => glyphPath(sarees, g)).join("")}</svg><div class="sg"></div><div class="tag">FIVE TOWNS · ONE FAMILY OF SILK</div></div>`;

const RIBBON = `<svg class="ribbon" viewBox="0 0 390 844" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="sp-rb" x1="0" x2="1"><stop offset="0" stop-color="#e2c47a" stop-opacity="0"/><stop offset=".4" stop-color="#f0d58e"/><stop offset="1" stop-color="#b3122e"/></linearGradient></defs><path d="M-40 640C80 560 140 700 230 600S360 470 440 520" stroke="url(#sp-rb)" stroke-width="22" pathLength="1" opacity=".5"/><path d="M-40 700C90 610 170 760 260 650S370 540 440 590" stroke="url(#sp-rb)" stroke-width="2.5" pathLength="1" opacity="1"/></svg>`;

const DUST_HTML = `<div class="dust">${DUST.map((p) => `<i style="left:${p.x}%;top:${p.y}%;width:${p.s}px;height:${p.s}px;--d:${p.d}s;--t:${p.t}s"></i>`).join("")}</div>`;

/** "full" is used on the home page; every other page gets the short version. */
export function splashHtml(variant: "full" | "mini") {
  const stage =
    variant === "full"
      ? `<div class="ink"></div><div class="thread"><i></i></div>${photo()}${figureSvg()}${RIBBON}${DUST_HTML}<div class="veil"></div>${MARK}`
      : `<div class="ink"></div>${MARK}`;
  return `<div id="splash" class="${variant}" aria-hidden="true" onclick="document.documentElement.dataset.splash='skipped'"><div class="stage">${stage}<div class="skip">TAP TO SKIP</div></div>${PALLU}</div>`;
}
