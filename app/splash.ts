// S0 Splash, "the thread". Inline HTML + CSS only (~2.5 KB), painted before any JavaScript.
// position:fixed over content that is already rendered: zero layout shift, never delays the hero image.
//   first visit in a session: thread draws (0–0.9s), loops into the monogram, sheen, pallu parts (to 1.6s)
//   return within the session: a 0.45s monogram pulse
//   reduced motion or no JS: no splash
// Tap anywhere to skip.
import { ARCH_PATH, S_PATH } from "./components/Monogram";

export const SPLASH_CSS = `
#splash{position:fixed;inset:0;z-index:100;display:none;pointer-events:auto}
html[data-splash=first] #splash,html[data-splash=return] #splash{display:block}
#splash .p{position:absolute;top:0;bottom:0;width:50.5%;background:#120b08}
#splash .l{left:0;border-right:1px solid #c9a44c}#splash .r{right:0;border-left:1px solid #c9a44c}
#splash svg{position:absolute;left:50%;top:50%;width:min(46vw,190px);transform:translate(-50%,-56%);overflow:visible}
#splash path{fill:none;stroke:#c9a44c;stroke-linecap:round;stroke-linejoin:round}
#splash .t{stroke-width:2.2;stroke-dasharray:1;stroke-dashoffset:1}
#splash .w{font:500 11px/1 system-ui,sans-serif;letter-spacing:.42em;color:#c9a44c;position:absolute;left:0;right:0;top:calc(50% + min(28vw,118px));text-align:center;opacity:0}
html[data-splash=first] #splash .t{animation:sp-draw .95s cubic-bezier(.33,0,.15,1) forwards}
html[data-splash=first] #splash .s{animation-delay:.25s}
html[data-splash=first] #splash svg{animation:sp-glow .5s .95s ease-out forwards,sp-fade .25s 1.15s ease-in forwards}
html[data-splash=first] #splash .l{animation:sp-l .5s 1.12s cubic-bezier(.65,0,.35,1) forwards}
html[data-splash=first] #splash .r{animation:sp-r .5s 1.12s cubic-bezier(.65,0,.35,1) forwards}
html[data-splash=first] #splash{animation:sp-off 0s 1.62s forwards}
html[data-splash=first] #splash .w{animation:sp-in .5s .55s cubic-bezier(.22,1,.36,1) forwards,sp-fade .25s 1.1s ease-in forwards}
html[data-splash=return] #splash .t{stroke-dashoffset:0}
html[data-splash=return] #splash svg{animation:sp-pulse .45s cubic-bezier(.22,1,.36,1) forwards}
html[data-splash=return] #splash{animation:sp-fadeall .25s .3s ease-in forwards}
#splash.skip{animation:sp-fadeall .22s ease-in forwards!important}
@keyframes sp-draw{to{stroke-dashoffset:0}}
@keyframes sp-in{to{opacity:1}}
@keyframes sp-fade{to{opacity:0}}
@keyframes sp-glow{50%{filter:drop-shadow(0 0 14px #e9cd84)}to{filter:drop-shadow(0 0 4px #e9cd84)}}
@keyframes sp-l{to{transform:translateX(-102%)}}
@keyframes sp-r{to{transform:translateX(102%)}}
@keyframes sp-off{to{visibility:hidden;pointer-events:none}}
@keyframes sp-pulse{from{transform:translate(-50%,-56%) scale(.86);opacity:.4}to{transform:translate(-50%,-56%) scale(1);opacity:1}}
@keyframes sp-fadeall{to{opacity:0;visibility:hidden;pointer-events:none}}
@media (prefers-reduced-motion:reduce){#splash{display:none!important}}
`;

export const SPLASH_HTML = `<div id="splash" aria-hidden="true" onclick="this.classList.add('skip')"><div class="p l"></div><div class="p r"></div><svg viewBox="0 0 100 100"><path class="t" pathLength="1" d="M-120 92H14${ARCH_PATH.slice(6)}"/><path class="t s" pathLength="1" stroke-width="3.2" d="${S_PATH}"/></svg><div class="w">SHOBHA SAREES</div></div>`;
