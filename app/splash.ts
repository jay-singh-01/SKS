// S0 Splash, "the thread". Inline HTML + CSS only, painted before any JavaScript, over content that is
// already rendering underneath (position: fixed, so zero layout shift; the hero image still loads first).
//
// First visit in a session (~5 s):
//   0.0–0.6  loom warp threads rise out of the ink
//   0.3–1.9  a gold thread runs in from the left and climbs into the temple arch
//   1.3–2.4  the thread loops into the "S"; the monogram glows
//   2.2–3.0  SHOBHA SAREES appears, letter-spacing drawing in like thread on a spool
//   2.8–3.6  స్వాగతం · ಸ್ವಾಗತ (welcome) rises
//   3.3–4.3  the five towns appear one by one
//   0.0–4.4  a zari progress line fills along the bottom
//   4.5–5.2  the screen parts like a pallu pulled aside, revealing the hero
// Return within the session (~2 s): the finished monogram pulses, the wordmark and line, then the pallu parts.
// Reduced motion or no JavaScript: no splash. Tap anywhere to skip.
import { ARCH_PATH, S_PATH } from "./components/Monogram";

const TOWNS = ["Raichur", "Adoni", "Kurnool", "Nandyal", "Anantapur"];

export const SPLASH_CSS = `
#splash{position:fixed;inset:0;z-index:100;display:none;pointer-events:auto;overflow:hidden;color:#c9a44c;font-family:system-ui,sans-serif}
html[data-splash=first] #splash,html[data-splash=return] #splash{display:block}
#splash .p{position:absolute;top:0;bottom:0;width:50.5%;background:radial-gradient(120% 70% at 50% 45%,#2a120d 0%,#120b08 62%)}
#splash .l{left:0}#splash .r{right:0}
#splash .fade{position:absolute;inset:0}
#splash .warp{position:absolute;inset:0;background:repeating-linear-gradient(90deg,rgba(201,164,76,.10) 0 1px,transparent 1px 18px);opacity:0}
#splash .c{position:absolute;left:0;right:0;top:50%;transform:translateY(-58%);display:flex;flex-direction:column;align-items:center;text-align:center}
#splash svg{width:min(40vw,170px);overflow:visible}
#splash path{fill:none;stroke:#c9a44c;stroke-linecap:round;stroke-linejoin:round}
#splash .t{stroke-width:2.4;stroke-dasharray:1;stroke-dashoffset:1}
#splash .wm{margin-top:22px;font:500 13px/1 system-ui,sans-serif;letter-spacing:1.2em;padding-left:1.2em;opacity:0;white-space:nowrap}
#splash .sg{margin-top:18px;height:26px;width:168px;opacity:0;background:#e2c47a;-webkit-mask:url(/sg/swagatamTe.svg) left center/contain no-repeat,url(/sg/swagataKn.svg) right center/contain no-repeat;mask:url(/sg/swagatamTe.svg) left center/contain no-repeat,url(/sg/swagataKn.svg) right center/contain no-repeat}
#splash .tw{margin-top:22px;display:flex;flex-wrap:wrap;justify-content:center;gap:6px 14px;max-width:88vw;font:500 10px/1.4 system-ui,sans-serif;letter-spacing:.32em;color:#d9cfba}
#splash .tw span{opacity:0}
#splash .bar{position:absolute;left:12%;right:12%;bottom:calc(10% + env(safe-area-inset-bottom,0px));height:1px;background:rgba(201,164,76,.18)}
#splash .bar i{display:block;height:100%;background:linear-gradient(90deg,#8a6a26,#f0d58e,#c9a44c);transform-origin:left;transform:scaleX(0);box-shadow:0 0 10px #e9cd84}
#splash .skip{position:absolute;left:0;right:0;text-align:center;bottom:calc(5% + env(safe-area-inset-bottom,0px));font:400 10px system-ui,sans-serif;letter-spacing:.3em;color:rgba(247,241,227,.45);opacity:0}
html[data-splash=first] #splash .warp{animation:sp-in .6s ease-out forwards,sp-shimmer 2.4s 2s ease-in-out}
html[data-splash=first] #splash .t{animation:sp-draw 1.6s .3s cubic-bezier(.33,0,.15,1) forwards}
html[data-splash=first] #splash .s{animation-duration:1.1s;animation-delay:1.3s}
html[data-splash=first] #splash svg{animation:sp-glow 1s 2.2s ease-out}
html[data-splash=first] #splash .wm{animation:sp-wm .9s 2.2s cubic-bezier(.22,1,.36,1) forwards}
html[data-splash=first] #splash .sg{animation:sp-up .8s 2.8s cubic-bezier(.22,1,.36,1) forwards}
html[data-splash=first] #splash .tw span{animation:sp-up .5s cubic-bezier(.22,1,.36,1) forwards}
${TOWNS.map((_, i) => `html[data-splash=first] #splash .tw span:nth-child(${i + 1}){animation-delay:${(3.3 + i * 0.2).toFixed(1)}s}`).join("\n")}
html[data-splash=first] #splash .bar i{animation:sp-bar 4.4s cubic-bezier(.45,.05,.35,1) forwards}
html[data-splash=first] #splash .skip{animation:sp-in .6s 1.2s forwards}
html[data-splash=first] #splash .fade{animation:sp-out .4s 4.4s ease-in forwards}
html[data-splash=first] #splash .l{animation:sp-l .7s 4.55s cubic-bezier(.65,0,.35,1) forwards}
html[data-splash=first] #splash .r{animation:sp-r .7s 4.55s cubic-bezier(.65,0,.35,1) forwards}
html[data-splash=first] #splash{animation:sp-off 0s 5.25s forwards}
html[data-splash=return] #splash .t{stroke-dashoffset:0}
html[data-splash=return] #splash .warp{opacity:1}
html[data-splash=return] #splash svg{animation:sp-pulse .8s cubic-bezier(.22,1,.36,1) both}
html[data-splash=return] #splash .wm{animation:sp-wm .7s .2s cubic-bezier(.22,1,.36,1) forwards}
html[data-splash=return] #splash .bar i{animation:sp-bar 1.3s cubic-bezier(.45,.05,.35,1) forwards}
html[data-splash=return] #splash .fade{animation:sp-out .3s 1.3s ease-in forwards}
html[data-splash=return] #splash .l{animation:sp-l .6s 1.4s cubic-bezier(.65,0,.35,1) forwards}
html[data-splash=return] #splash .r{animation:sp-r .6s 1.4s cubic-bezier(.65,0,.35,1) forwards}
html[data-splash=return] #splash{animation:sp-off 0s 2s forwards}
html[data-splash=skipped] #splash,#splash.skip-now{display:block;animation:sp-gone .3s ease-in forwards!important}
@keyframes sp-draw{to{stroke-dashoffset:0}}
@keyframes sp-in{to{opacity:1}}
@keyframes sp-out{to{opacity:0;transform:scale(.97)}}
@keyframes sp-up{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
@keyframes sp-wm{from{opacity:0;letter-spacing:1.2em}to{opacity:1;letter-spacing:.42em}}
@keyframes sp-shimmer{50%{opacity:.45}}
@keyframes sp-glow{40%{filter:drop-shadow(0 0 16px #f0d58e)}to{filter:drop-shadow(0 0 3px #e9cd84)}}
@keyframes sp-bar{to{transform:scaleX(1)}}
@keyframes sp-l{from{box-shadow:inset -2px 0 0 #e9cd84}to{transform:translateX(-102%);box-shadow:inset -2px 0 0 #e9cd84}}
@keyframes sp-r{from{box-shadow:inset 2px 0 0 #e9cd84}to{transform:translateX(102%);box-shadow:inset 2px 0 0 #e9cd84}}
@keyframes sp-off{to{visibility:hidden;pointer-events:none}}
@keyframes sp-pulse{from{transform:scale(.86);opacity:.3}to{transform:none;opacity:1}}
@keyframes sp-gone{to{opacity:0;visibility:hidden;pointer-events:none}}
@media (prefers-reduced-motion:reduce){#splash{display:none!important}}
`;

export const SPLASH_HTML = `<div id="splash" aria-hidden="true" onclick="document.documentElement.dataset.splash='skipped'"><div class="p l"></div><div class="p r"></div><div class="fade"><div class="warp"></div><div class="c"><svg viewBox="0 0 100 100"><path class="t" pathLength="1" d="M-140 92H14${ARCH_PATH.slice(6)}"/><path d="M22 92V46C22 27 35 16 50 16s28 11 28 30v46" class="t" pathLength="1" stroke-width="1" opacity=".55"/><path class="t s" pathLength="1" stroke-width="3.4" d="${S_PATH}"/></svg><div class="wm">SHOBHA SAREES</div><div class="sg"></div><div class="tw">${TOWNS.map((t) => `<span>${t.toUpperCase()}</span>`).join("")}</div></div><div class="bar"><i></i></div><div class="skip">TAP TO SKIP</div></div></div>`;
