# Award self-review

Captured with `node tests/shots.mjs` (390×844 and 360×800 mobile Chrome emulation), `node tests/focus.mjs` (scene close-ups), `node tests/trace.mjs` (4× CPU trace) and Lighthouse mobile. Scores are my critical judgement, 1–10.

## Scores (final pass)

| Criterion | Score | Evidence |
|---|---|---|
| Design | 8.5 | Editorial Fraunces type at 17vw, ink/ivory scene rhythm, original temple borders, kolam, embroidered map, a wedding trunk; every viewport is a composition, not a template. |
| Usability | 8.5 | Bottom bar with Nearest · Call · WhatsApp · Trunk; every gesture has a button; missing data hidden; 24/24 smoke tests; AA contrast; Lighthouse accessibility 95–100. |
| Creativity | 9 | Thread map that draws itself, shuttle loom, colour dial with haptics, Weave Lens, wedding trunk, Saree Swipe, WhatsApp share card. |
| Content | 8 | 45 real catalogue sarees from four brands + honest craft notes for 20 weaves; only facts from the content files. Owner photos and stories will lift this further. |
| Mobile | 8.5 | Designed at 360–390 px first; native scrolling; sticky stages instead of scroll-jacking; safe areas. |
| Performance | 8 | Initial JS 151–165 KB gz (budget 180), hero 104 KB, fonts 82 KB, CLS ≤ 0.035. Lighthouse mobile (simulated): store page 98, collections 82, home 73 (TBT 1.2 s: the home page is nine cinematic scenes; tier-A WebGL runs during the test). |

## Fixes made during review

1. The "05" numeral collided with the map headline → moved low behind the map, 30% opacity.
2. Reels and the colour grid opened on KSIC's white-background mannequin shots → lifestyle images first, KSIC last.
3. Names like "Art. 2550/2G1018 UNI (Georgette Saree )" → "Silk Georgette · 2550/2G1018".
4. The colour dial rendered off-screen (Tailwind v4 `translate` plus an inline transform translated twice) → fixed. Same bug in the reels' heart pop.
5. Hydration mismatches on store and visit pages (today's row, festival note) → computed after mount.
6. Initial JS 251 → 161 KB: Motion only in lazy chunks, supergraphics as SVG masks, slim image manifest.
7. Paint at 4× CPU on the store page 829 → 134 ms: composited button shimmer, foil and grain.
8. Home TBT (Lighthouse simulated) 4.4 s → 1.2 s: GSAP replaced by CSS scroll timelines, Suspense-split hydration, `content-visibility` on offscreen scenes.

## Known gaps (honest)

- Home performance score is 73, below the brief's 90 target. The next levers are: lazy-hydrating the below-fold scenes, or splitting the long home page into a shorter home plus deeper pages.
- No real drape videos yet; reels use catalogue stills.
- Native-speaker review of all Telugu/Kannada words is pending (list in `DECISIONS.md`).
- Not yet tested on a physical phone, iPhone Safari, Opera or UC Browser; only Chromium emulation here.
