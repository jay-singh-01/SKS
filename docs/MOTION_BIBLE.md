# Motion bible

Tokens live in `app/motion/tokens.ts` and as CSS variables in `app/styles/app.css`.

| Token | Value | Use |
|---|---|---|
| `silk` | cubic-bezier(0.22, 1, 0.36, 1) | Reveals, entrances |
| `drape` | cubic-bezier(0.65, 0, 0.35, 1) | Scene and page changes |
| `thread` | cubic-bezier(0.33, 0, 0.15, 1) | Anything that draws a line |
| spring `tap` | 260 / 26 | Press feedback |
| spring `sheet` | 140 / 22 | Bottom sheets, story viewer |
| spring `card` | 320 / 30 | Swipe cards |
| micro / UI / reveal / page | 150 / 260 / 700 / 520 ms | |
| stagger | 40–95 ms, max 8 at once | |

| Interaction | Token | Where |
|---|---|---|
| Splash thread draw | `thread` 0.95 s | `app/splash.ts` |
| Splash pallu part | `drape` 0.5 s | `app/splash.ts` |
| Hero headline rise | `silk` 1.05 s, 95 ms stagger | `.hero-line` |
| Hero fades (kicker, copy, CTAs) | `silk` 0.9 s | `.hero-fade` |
| Hero script-word cycle | `drape` 9 s loop | `.hero-cycle` |
| Hero exit into a card | scroll (view timeline, exit range) | `.hero-media` |
| WebGL silk ripple and sheen | time + pointer (lerp 0.08) | `app/gl/SilkShader.tsx` |
| Map thread draw, pin bloom, "05" fill | scroll (`--map` timeline) | `.map-thread`, `.map-pin`, `.numeral-fill` |
| Loom shuttle | scroll (`--loom` timeline) | `.loom-track` |
| Loom skew | velocity, clamped ±6°, decay 0.86 | `Loom.tsx` |
| Swatch drift | `drape` 4.5 s | `.loom-swatch` |
| Reels Ken Burns | linear 10 s | `.reel-play` |
| Double-tap heart pop + burst | `silk` 0.7 s / 0.6 s | `heart-pop`, `burst` |
| Colour-dial settle | `silk` 520 ms | `Play.tsx` |
| Colour grid re-entry | `silk` 520 ms, 45 ms stagger | `.dial-in` |
| Weave Lens open | `silk` 220 ms | `lens-in` |
| Trunk lid and drapes | scroll (`--trunk` timeline) | `.trunk-lid`, `.trunk-drape` |
| Quiz step | `silk` 450 ms | `step-in` |
| Quiz result unfold | `silk` 800 ms, 350 ms stagger | `.unfold` |
| Swipe card | spring `card`; exit 350 ms | `SwipeDeck.tsx` |
| Bottom sheet | spring `sheet`; drag to close | `SheetPanels.tsx` |
| Story viewer | spring `sheet`; drag to close | `StoryViewer.tsx` |
| Menu reveal | `drape` 600 ms circle clip; items `silk` 600 ms, 50 ms stagger | `.menu` |
| Page transition (pallu wipe) | `drape` 560 ms clip-path | `::view-transition-new(.pallu)` |
| Button sheen sweep | `drape`, 5.5 s cycle | `.btn-gold::before` |
| Gold ripple | `silk` 520 ms | `.ripple` |
| Zari scroll line / knot | scroll | `.scroll-progress`, `.zari-thread`, `.knot-line` |

Rules: animate only `transform` and `opacity` (plus `clip-path` for one-off reveals). Infinite animations must be composited. Everything is disabled for `prefers-reduced-motion`.
