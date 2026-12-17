// S0 Splash, "The Woven Name". Inline HTML + CSS only, painted before any JavaScript, over the page that is
// already rendering underneath (position: fixed, zero layout shift). JS hydration waits for the stitching.
//
// Full version (first visit to the home page, ~8 s):
//   0.0–1.3  three gold silk threads ripple in from the edges and meet at the centre
//   0.9–3.0  the threads stitch "Shobha" letter by letter, tracing each letterform of the brand serif
//   2.8–3.6  the letters fill with molten zari gold; a sheen runs across; a temple border band weaves in below
//   3.5–4.3  SAREES, స్వాగతం · ಸ್ವಾಗತ and the tagline appear
//   4.6–6.3  the gold letters become windows onto silk; the name rushes towards you until the photo fills the screen
//   6.55–8.1 a zari-bordered pallu sweeps across and pulls away, revealing the same photograph as the hero
// Short version (~1.5 s; reloads, deep links, low-end phones): the name is stitched and gilded, then the pallu.
// Reduced motion or no JavaScript: no splash. Tap anywhere to skip.
import art from "./generated/splash.json";
import manifest from "./generated/images.json";

type Glyph = { d: string; x: number };
type Word = { w: number; scale: number; glyphs: Glyph[]; ascent: number; descent: number };
const shobha = art.shobha as Word;
const sarees = art.sarees as Word;

const glyphPath = (w: Word, g: Glyph, attrs = "") => `<path${attrs} transform="translate(${g.x} 0) scale(${w.scale} ${-w.scale})" d="${g.d}"/>`;
const vb = (w: Word) => `0 ${-w.ascent} ${w.w} ${w.ascent + w.descent}`;
const H = (w: Word) => w.ascent + w.descent;

// "Shobha" as a CSS mask: the gold letters later become windows onto the silk photograph.
const MASK = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb(shobha)}" width="${shobha.w}" height="${H(shobha)}">${shobha.glyphs.map((g) => glyphPath(shobha, g)).join("")}</svg>`,
)}")`;

function photo(cls: string) {
  const m = (manifest as Record<string, { widths: number[] }>).hero;
  if (!m) return "";
  const set = (ext: string) => m.widths.map((w) => `/img/hero-${w}.${ext} ${w}w`).join(", ");
  return `<picture class="${cls}"><source type="image/avif" srcset="${set("avif")}" sizes="100vw"><source type="image/webp" srcset="${set("webp")}" sizes="100vw"><img src="/img/hero-768.jpg" alt="" decoding="async"></picture>`;
}

const WORD = `<svg class="word" viewBox="${vb(shobha)}" aria-hidden="true"><defs><linearGradient id="sp-gold" gradientUnits="userSpaceOnUse" x1="-120" y1="0" x2="0" y2="0" spreadMethod="pad"><stop offset="0" stop-color="#9a7428"/><stop offset=".45" stop-color="#e9cd84"/><stop offset=".5" stop-color="#fff6d6"/><stop offset=".55" stop-color="#e9cd84"/><stop offset="1" stop-color="#b38a35"/><animate attributeName="x1" values="-160;${shobha.w}" dur="1.8s" begin="3.0s" fill="freeze"/><animate attributeName="x2" values="0;${shobha.w + 160}" dur="1.8s" begin="3.0s" fill="freeze"/></linearGradient></defs>${shobha.glyphs
  .map((g, i) => `<g class="g" style="--i:${i}">${glyphPath(shobha, g, ' pathLength="1"')}</g>`)
  .join("")}</svg>`;

const BAND = `<svg class="band" viewBox="0 0 300 14" preserveAspectRatio="none" aria-hidden="true"><path d="M0 1.5H300M0 12.5H300" stroke="#c9a44c" stroke-width="1"/>${Array.from({ length: 30 }, (_, i) => `<path d="M${i * 10} 11l5-7 5 7z" fill="#c9a44c"/>`).join("")}</svg>`;

const BELOW = `<div class="below">${BAND}<svg class="sarees" viewBox="${vb(sarees)}" aria-hidden="true">${sarees.glyphs.map((g) => glyphPath(sarees, g)).join("")}</svg><div class="sg"></div><div class="tag">FIVE TOWNS · ONE FAMILY OF SILK</div></div>`;

const THREADS = `<svg class="threads" viewBox="0 0 390 844" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="sp-th" x1="0" x2="1"><stop offset="0" stop-color="#c9a44c" stop-opacity="0"/><stop offset=".55" stop-color="#e9cd84"/><stop offset="1" stop-color="#fff2c8"/></linearGradient><linearGradient id="sp-th2" x1="1" x2="0"><stop offset="0" stop-color="#c9a44c" stop-opacity="0"/><stop offset=".55" stop-color="#e9cd84"/><stop offset="1" stop-color="#fff2c8"/></linearGradient></defs><path d="M-10 250C60 330 110 260 160 360S190 420 195 422" stroke="url(#sp-th)" pathLength="1"/><path d="M-10 610C70 520 120 600 165 500S190 430 195 422" stroke="url(#sp-th)" pathLength="1"/><path d="M400 300C330 420 280 330 240 420S205 424 195 422" stroke="url(#sp-th2)" pathLength="1"/><circle cx="195" cy="422" r="3" fill="#fff2c8"/></svg>`;

// The pallu that sweeps across at the end: kumkum silk with buttas, a broad zari border and a fringe edge.
const PALLU = `<svg class="pallu" viewBox="0 0 1600 1000" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="sp-silk" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#5a0f1e"/><stop offset=".22" stop-color="#b3122e"/><stop offset=".5" stop-color="#7a1426"/><stop offset=".78" stop-color="#b3122e"/><stop offset="1" stop-color="#5a0f1e"/></linearGradient><linearGradient id="sp-zari" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a6a26"/><stop offset=".5" stop-color="#f0d58e"/><stop offset="1" stop-color="#b98f37"/></linearGradient><pattern id="sp-butta" width="70" height="70" patternUnits="userSpaceOnUse"><path d="M35 14c9 0 13 7 11 15s-11 10-11 18c-6-4-9-11-6-19s2-14 6-14z" fill="#e2c47a" fill-opacity=".22"/></pattern></defs><path d="M140 0H1600V1000H40C90 820 20 700 70 520S30 220 140 0Z" fill="url(#sp-silk)"/><path d="M140 0H1600V1000H40C90 820 20 700 70 520S30 220 140 0Z" fill="url(#sp-butta)"/><path d="M140 0C30 220 120 300 70 520S90 820 40 1000H170C220 820 150 700 200 520S160 220 270 0Z" fill="url(#sp-zari)"/><path d="M190 0C80 220 170 300 120 520S140 820 90 1000" fill="none" stroke="#5a0f1e" stroke-width="5" stroke-dasharray="16 10"/><path d="M300 0C190 220 280 300 230 520S250 820 200 1000" fill="none" stroke="#e2c47a" stroke-width="3"/><path d="M330 0C220 220 310 300 260 520S280 820 230 1000" fill="none" stroke="#e2c47a" stroke-width="1.2" stroke-opacity=".7"/></svg>`;

// Word width on screen; the mask window uses the same box so the photo sits exactly inside the gold letters.
const WW = "min(84vw,560px)";

export const SPLASH_CSS = `
#splash{position:fixed;inset:0;z-index:100;display:none;overflow:hidden;background:#22051b;pointer-events:auto;-webkit-tap-highlight-color:transparent}
html[data-splash=first] #splash,html[data-splash=return] #splash{display:block}
#splash .stage{position:absolute;inset:0}
#splash .ink{position:absolute;inset:0;background:radial-gradient(80% 50% at 50% 50%,#2b130d 0%,#22051b 70%)}
#splash .threads{position:absolute;inset:0;width:100%;height:100%;opacity:0}
#splash .threads path{fill:none;stroke-width:1.4;stroke-linecap:round;stroke-dasharray:1;stroke-dashoffset:1;vector-effect:non-scaling-stroke}
#splash .threads circle{opacity:0}
#splash .center{position:absolute;left:50%;top:50%;width:${WW};transform:translate(-50%,-50%)}
#splash .word{display:block;width:100%;overflow:visible}
#splash .word path{fill:url(#sp-gold);fill-opacity:0;stroke:#f0d58e;stroke-width:1.3;stroke-dasharray:1;stroke-dashoffset:1;vector-effect:non-scaling-stroke;stroke-linejoin:round}
#splash .below{position:absolute;left:50%;top:calc(50% + ${WW} * ${(H(shobha) / shobha.w / 2).toFixed(3)} + 10px);transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;width:${WW}}
#splash .band{width:72%;height:12px;transform:scaleX(0)}
#splash .sarees{width:34%;margin-top:14px;overflow:visible;opacity:0}
#splash .sarees path{fill:#e2c47a}
#splash .sg{margin-top:16px;height:22px;width:150px;opacity:0;background:#e2c47a;-webkit-mask:url(/sg/swagatamTe.svg) left center/contain no-repeat,url(/sg/swagataKn.svg) right center/contain no-repeat;mask:url(/sg/swagatamTe.svg) left center/contain no-repeat,url(/sg/swagataKn.svg) right center/contain no-repeat}
#splash .tag{margin-top:12px;font:500 10px/1.4 system-ui,sans-serif;letter-spacing:.34em;color:#d9cfba;opacity:0;white-space:nowrap}
#splash .window{position:absolute;inset:0;opacity:0;-webkit-mask:${MASK} 50% 50%/${WW} auto no-repeat;mask:${MASK} 50% 50%/${WW} auto no-repeat}
#splash .window img,#splash .full-photo img{width:100%;height:100%;object-fit:cover;object-position:50% 22%;display:block}
#splash .window picture,#splash .full-photo{position:absolute;inset:0;display:block}
#splash .full-photo{opacity:0}
#splash .skip{position:absolute;right:16px;top:calc(14px + env(safe-area-inset-top,0px));font:500 10px system-ui,sans-serif;letter-spacing:.28em;color:#fff1f4aa;border:1px solid #c9a44c55;border-radius:99px;padding:7px 12px;opacity:0}
#splash .pallu{position:absolute;top:-10%;left:0;width:260%;height:120%;transform:translateX(105%) skewX(-8deg);will-change:transform}

html[data-splash=first] #splash.full .threads{animation:sp-in .2s forwards,sp-out .6s 1.35s ease-in forwards}
html[data-splash=first] #splash.full .threads path{animation:sp-draw 1.1s cubic-bezier(.33,0,.15,1) forwards}
html[data-splash=first] #splash.full .threads path:nth-of-type(2){animation-delay:.12s}
html[data-splash=first] #splash.full .threads path:nth-of-type(3){animation-delay:.22s}
html[data-splash=first] #splash.full .threads circle{animation:sp-flash .6s 1.05s ease-out forwards}
html[data-splash=first] #splash.full .word path{animation:sp-draw 1.15s calc(.95s + var(--i) * .3s) cubic-bezier(.45,0,.2,1) forwards,sp-gild .8s calc(2.8s + var(--i) * .06s) ease-out forwards}
html[data-splash=first] #splash.full .word{animation:sp-glow 1.1s 3.1s ease-out}
html[data-splash=first] #splash.full .band{animation:sp-band .9s 3.25s cubic-bezier(.22,1,.36,1) forwards}
html[data-splash=first] #splash.full .sarees{animation:sp-wm 1s 3.5s cubic-bezier(.22,1,.36,1) forwards}
html[data-splash=first] #splash.full .sg{animation:sp-up .8s 3.85s cubic-bezier(.22,1,.36,1) forwards}
html[data-splash=first] #splash.full .tag{animation:sp-up .8s 4.1s cubic-bezier(.22,1,.36,1) forwards}
html[data-splash=first] #splash.full .center{animation:sp-out .5s 4.75s ease-in forwards}
html[data-splash=first] #splash.full .below{animation:sp-out .5s 4.6s ease-in forwards}
html[data-splash=first] #splash.full .window{animation:sp-in .55s 4.6s ease-out forwards,sp-zoom 1.5s 5.05s cubic-bezier(.7,0,.84,0) forwards}
html[data-splash=first] #splash.full .full-photo{animation:sp-in .55s 5.85s ease-in forwards}
html[data-splash=first] #splash.full .skip{animation:sp-in .6s 1.2s forwards}
html[data-splash=first] #splash.full .stage{animation:sp-hide 0s 7.3s forwards}
html[data-splash=first] #splash.full .pallu{animation:sp-sweep 1.55s 6.55s cubic-bezier(.65,0,.35,1) forwards}
html[data-splash=first] #splash.full{animation:sp-bgoff 0s 7.3s forwards,sp-off 0s 8.1s forwards}

html[data-splash=return] #splash .threads,html[data-splash=return] #splash .window,html[data-splash=return] #splash .full-photo,html[data-splash=return] #splash .sg,html[data-splash=return] #splash .tag,
#splash.mini .sg,#splash.mini .tag{display:none}
html[data-splash=return] #splash .word path,html[data-splash=first] #splash.mini .word path{animation:sp-draw .45s calc(.05s + var(--i) * .05s) cubic-bezier(.45,0,.2,1) forwards,sp-gild .35s calc(.45s + var(--i) * .03s) ease-out forwards}
html[data-splash=return] #splash .band,html[data-splash=first] #splash.mini .band{animation:sp-band .4s .5s cubic-bezier(.22,1,.36,1) forwards}
html[data-splash=return] #splash .sarees,html[data-splash=first] #splash.mini .sarees{animation:sp-wm .45s .55s cubic-bezier(.22,1,.36,1) forwards}
html[data-splash=return] #splash .stage,html[data-splash=first] #splash.mini .stage{animation:sp-hide 0s 1.05s forwards}
html[data-splash=return] #splash .pallu,html[data-splash=first] #splash.mini .pallu{animation:sp-sweep .75s .75s cubic-bezier(.65,0,.35,1) forwards}
html[data-splash=return] #splash,html[data-splash=first] #splash.mini{animation:sp-bgoff 0s 1.05s forwards,sp-off 0s 1.5s forwards}

html[data-splash=skipped] #splash{display:block;animation:sp-gone .35s ease-in forwards}
@keyframes sp-draw{to{stroke-dashoffset:0}}
@keyframes sp-gild{to{fill-opacity:1;stroke-opacity:.35}}
@keyframes sp-in{to{opacity:1}}
@keyframes sp-out{to{opacity:0}}
@keyframes sp-flash{0%{opacity:0;r:2}40%{opacity:1;r:7}100%{opacity:0;r:14}}
@keyframes sp-glow{50%{filter:drop-shadow(0 0 14px #f0d58e99)}}
@keyframes sp-band{to{transform:scaleX(1)}}
@keyframes sp-wm{from{opacity:0;transform:scaleX(1.35)}to{opacity:1;transform:none}}
@keyframes sp-up{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
@keyframes sp-zoom{to{-webkit-mask-size:2600vw auto;mask-size:2600vw auto}}
@keyframes sp-hide{to{visibility:hidden}}
@keyframes sp-sweep{from{transform:translateX(105%) skewX(-8deg)}to{transform:translateX(-105%) skewX(-8deg)}}
@keyframes sp-bgoff{to{background:transparent}}
@keyframes sp-off{to{visibility:hidden;pointer-events:none}}
@keyframes sp-gone{to{opacity:0;visibility:hidden;pointer-events:none}}
@media (prefers-reduced-motion:reduce){#splash{display:none!important}}
`;

/** "full" is used on the home page; every other page gets the short version. */
export function splashHtml(variant: "full" | "mini") {
  const stage =
    variant === "full"
      ? `<div class="ink"></div>${THREADS}<div class="window">${photo("")}</div>${photo("full-photo")}<div class="center">${WORD}</div>${BELOW}`
      : `<div class="ink"></div><div class="center">${WORD}</div>${BELOW}`;
  return `<div id="splash" class="${variant}" aria-hidden="true" onclick="document.documentElement.dataset.splash='skipped'"><div class="stage">${stage}<div class="skip">TAP TO SKIP</div></div>${PALLU}</div>`;
}
