# Home page storyboard

One continuous gold zari thread runs down the page (`ZariThread`, a scroll timeline on `scroll(root)`) and ties a knot at the end. Total pinned length: map 2.6 screens tall (1.6 of pinned travel), loom 2.9 tall (1.9 of travel), so 3.5 screens in all. A fast flick always gets past: both are sticky stages inside normal-flow sections, never scroll-jacked.

| # | Scene | Loop step | Duration / trigger | Easing | What the thumb does | Tier B | Tier C / reduced motion |
|---|---|---|---|---|---|---|---|
| S0 | **Splash, "the thread"**: a gold thread draws, loops into the monogram, glows, then the screen parts like a pallu | Hook | First visit ≤ 1.6 s; return 0.45 s pulse | `thread` for drawing, `drape` for the part | Tap anywhere to skip | Same (CSS only) | No splash |
| S1 | **Hero, "the unfurling pallu"**: full-bleed silk portrait; headline lines rise; పట్టు → ರೇಷ್ಮೆ → Silk cycles behind; on scroll the image shrinks back into a card | Hook | Lines 1.05 s, staggered 95 ms after the splash; cycle 9 s | `silk` | "Find your nearest Shobha" opens the picker | CSS Ken Burns + sheen (no WebGL) | Single Ken Burns, no exit scale |
| S2 | **Stories rail, "New at the store"**: rings per store, bridal and today's pick | Wonder | Tap → full-screen viewer, 5 s per frame | sheet spring | Tap left/right, hold to pause, swipe down to close | Same | Same, no Ken Burns |
| S3 | **"The thread that connects us"**: embroidered map; the thread draws Raichur → Adoni → Kurnool → Nandyal → Anantapur; each pin blooms on arrival; "05" fills | Wonder | Scrubbed across `contain 8%–82%` of a 260svh section | linear (scroll) | Tap a flower: store sheet. "Nearest to me": a dashed thread from you to the nearest store | Same | Finished map, static, normal height |
| S4 | **The loom**: weave cards slide like a shuttle; warp threads shiver; swatches drift; cards skew with speed | Wonder | Scrubbed across a 290svh section | linear (scroll), velocity decays at 0.86 per frame | Tap a card: shared-element morph into the collection | Same | Native horizontal rail with snap |
| S5 | **Drape reels**: full-screen snap feed | Play | Ken Burns 10 s while ≥ 60% visible | linear | Swipe up; double-tap to heart (gold burst); Ask on WhatsApp; "Skip reels" | Same | Still frames |
| S6 | **Play with silk**: colour dial and Weave Lens | Play | Grid re-enters in 520 ms, staggered 45 ms | `silk`, `card` spring for the dial | Spin the dial (4 ms vibration per colour) re-tints `--accent`; press and hold a saree for the 2.5× loupe | Same | Same, no entrance animation |
| S7 | **The wedding trunk**: the lid opens and bridal drapes rise in parallax | Wonder | `entry 40% → cover 45%` view timeline | linear (scroll) | "Plan a bridal visit" (date + store → WhatsApp); "Turn on shimmer" (tilt) | Same | Trunk open, static |
| S8 | **Find your saree** + **Saree Swipe teaser** | Play → Collect → Share | Steps slide in 450 ms; results unfold 800 ms, staggered 350 ms | `silk` | Three taps → three weaves, the nearest store, share on WhatsApp; swipe cards right to save | Same | Same, without transforms |
| S9 | **Festival edit → "Come feel the silk." → the knot** | Visit | Knot ties on `view()` | `thread` | One big button per town (open-now + distance) | Same | Static |

Persistent: zari scroll-progress line, navigation thread with a shuttle, bottom bar (Nearest · Call · WhatsApp · Trunk; hides on scroll down), pallu-wipe route transition (520 ms `drape`; 150 ms crossfade for reduced motion), gold ripple on every button, long-press the monogram for a kolam.
