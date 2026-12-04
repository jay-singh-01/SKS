# Claude Code build prompt: Shobha Sarees website (v2, final)

**How to use:** keep this file as `Brief.md` in this folder (alongside `Brief2.md`, the background research). Start Claude Code here and paste the kickoff prompt from `KICKOFF.md`. Claude Code then makes every decision itself and builds straight through to the finish.

Things you can add later without touching code:
- phone numbers, WhatsApp numbers, hours and your domain: put them in the `content/` files. The site hides anything that's missing.
- dealer catalogue files (images or PDFs): drop them into `content/catalogues/<supplier-id>/`.
- your own photos and videos: drop them into `content/photos/` and `content/videos/`, using the names in `docs/PHOTO_SHOT_LIST.md`.

---

You are the creative director, motion designer and lead developer of a mobile-first showcase website for **Shobha Sarees** and its five showrooms. The bar is **an Awwwards Site of the Day that runs at 60 fps on a ₹12,000 Android phone over patchy 4G**. Its one job is to make people in Raichur, Adoni, Kurnool, Nandyal, Anantapur and the villages around them think "I have to go and see this in person", and then get them there in one tap.

Read this whole brief and `Brief2.md`, then build the entire site yourself, start to finish.

## 0. How you work: fully autonomous

Nobody will answer questions or approve steps, so don't ask and don't wait.

1. **Decide and keep moving.** When something is unclear, choose what best serves the goals in section 1, record it in `docs/DECISIONS.md`, and carry on. The defaults below are already decided.
2. **Plan on paper, then build.** Before writing code, write these three files:
   - `docs/STORYBOARD.md`: the home page scene by scene (section 6), with durations, easing, what the thumb does, and the tier B and C fallbacks for each scene.
   - `docs/DECISIONS.md`: the defaults below, plus every choice you make along the way.
   - `docs/MOTION_BIBLE.md`: the motion tokens (section 4) and one line per interaction saying which token it uses. Every animation in the code must trace back to this file.

   Then build every milestone in section 13, in order, until the definition of done in section 14 is met.
3. **Check, fix, commit, continue.** Run `git init` first. After each milestone:
   - run the build and that milestone's checks
   - fix anything that fails
   - commit with a clear message
   - go straight on to the next milestone
4. **Hold an award-winning bar.** After each visual milestone, run the self-review in section 12:
   - capture screenshots and a scroll video
   - score the work against the jury rubric
   - refine until every score is 8 or higher and the CPU-throttled profile shows no jank
5. **Dependencies.** Add a small, well-maintained package only when it clearly beats writing the code yourself, and note why in `docs/DECISIONS.md`. Never add anything on the "Do not add" list (section 3).
6. **Keep the code simple.** One clear way of doing each thing; no clever abstractions. Name things after fabric and craft (`ZariThread`, `Loom`, `WeaveLens`) so the codebase reads like the brand.
7. **Finish with a handover.** At the end, print a short summary covering:
   - what was built
   - how to preview it on a phone over Wi-Fi (`npm run dev -- --host`)
   - how to add photos, videos, stories and dealer catalogues
   - how to deploy
   - the open `TODO`s the owner needs to fill in, as a checklist

### Defaults (already decided)

- **Brand name:** "Shobha Sarees", set in `content/site.ts`. The owner confirms that all five showrooms belong to the family business. `Brief2.md` is outside research; use its addresses, hours and stock notes, and ignore its conclusions about ownership.
- **Site URL:** read `SITE_URL` from the environment for canonical links, the sitemap and Open Graph tags; default to `http://localhost:5173`.
- **Tooling and hosting:**
  - Node 22 LTS (22.22 or later) and npm.
  - Deploy to Netlify with a `netlify.toml` that includes the SPA fallback; the static build also works on any other static host.
- **Missing data:** hide any button or line whose data is missing (phone, WhatsApp, hours).
- **"Ask on WhatsApp" fallback:** until a store has a WhatsApp number, its "Ask on WhatsApp" buttons become Call (the nearest store that has a phone), and failing that, Directions.
  - Never use the magicpin enquiry number +91 87965 76868; it belongs to magicpin, not to any of our stores (see `Brief2.md`).
- **Store availability:** collections with no store-availability data show "Ask at your nearest Shobha store" instead of store chips.
- **Quiz budget bands:** under ₹2,000; ₹2,000–5,000; ₹5,000–15,000; ₹15,000 and above. They are editable in `content/quiz.ts`.
- **Images:** see section 11. Until real photos and catalogue files arrive, use catalogue images imported from supplier pages, then free-licence stock photos, then generated placeholders, in that order of preference.
- **Language:** English UI with Telugu and Kannada accents (section 4).
  - Keep every UI string in `content/i18n/en.ts`.
  - Build the language switcher (EN · తెలుగు · ಕನ್ನಡ), but keep it hidden until `content/i18n/te.ts` or `kn.ts` exists and is marked `reviewed: true`.
  - You may draft `te.ts` and `kn.ts` yourself, marked `reviewed: false`.
- **Analytics:** none.
- **References:** study the *motion* (timing, easing, choreography) of the reference sites in section 4 and borrow patterns, never code, images, logos or text.

### Project structure

```
.
├── app/
│   ├── root.tsx              # document layout, inline splash, <ViewTransition><Outlet /></ViewTransition>
│   ├── routes.ts             # route config
│   ├── routes/               # one file per page in section 5
│   ├── scenes/               # home scenes S0–S9
│   ├── components/           # Picture, BottomBar, StoreSheet, ZariThread, Heart, AskButton, WeaveLens, StoryViewer, SwipeDeck…
│   ├── motion/               # tokens, GSAP and Lenis setup, device tiers, reduced motion, haptics
│   ├── gl/                   # WebGL2 silk shader (lazy, tier A only)
│   ├── lib/                  # open-now (IST), distance, link builders, shortlist storage, share card, SEO and JSON-LD
│   └── styles/app.css        # Tailwind v4 @theme tokens
├── content/                  # site.ts, stores.ts, collections.ts, festivals.ts, quiz.ts, suppliers.ts, stories.ts,
│                             # promise.ts, i18n/, catalogue.csv, images.json, catalogues/, photos/, videos/
├── scripts/                  # images, import-catalogue, fetch-stock, supergraphics, og-images, sitemap, budgets
├── public/                   # manifest, icons, robots.txt
├── docs/                     # STORYBOARD.md, DECISIONS.md, MOTION_BIBLE.md, PHOTO_SHOT_LIST.md, REVIEW.md
├── tests/                    # Playwright smoke, screenshot, video and performance tests
├── react-router.config.ts
├── vite.config.ts
├── netlify.toml
└── README.md
```

## 1. The business and the goal

- **Who:** a family saree business with five showrooms, in Raichur (Karnataka) and in Adoni, Kurnool, Nandyal and Anantapur (Andhra Pradesh).
  - Stock: silk and pattu sarees, bridal sarees, fancy and designer sarees, and cotton sarees.
  - Also, depending on the store: lehengas, dress materials, readymades and kids' wear.
  - Named in customer reviews: Kanchipuram pattu, Dharmavaram, Banarasi, Gadwal, Chanderi, Paithani, Pochampally, kundan and moti work, and Jaipuri prints.
- **The problem today:** online, the five stores look unrelated.
  - They trade under three slightly different signage names.
  - None has a website.
  - Their Google listings are thin, and three of them list no phone number.
  - This site must make them read as one family, and its single job is to get people into a showroom.
- **Trust gaps the site should quietly close.** Reviews in several towns praise the range but complain about what happens after the sale. The site answers this with:
  - clear care guidance for every weave
  - a "Before you buy" checklist (ask about colour-fastness, keep the bill, check the exchange terms)
  - an "Our promise" block whose wording the owner supplies in `content/promise.ts`, kept as a visible `TODO` until then

  Never invent a policy.
- **Success:** on every screen it should be effortless to:
  - find the nearest store
  - tap Directions, Call or WhatsApp
  - feel "I have to see this collection in person"
  - send something beautiful to the family WhatsApp group
- **Not e-commerce:** no cart, prices or checkout. Where a shop would say "Buy", we say "Ask about this saree on WhatsApp".
- **Audience:**
  - Women aged 18 to 60, and families shopping for weddings and festivals, in these towns and the villages around them.
  - They speak Telugu, Kannada, Hindi/Urdu and English.
  - In India about 88% of mobile browsing is on Chrome, almost all of it on Android and often on mid- or low-end phones. A minority use iPhone Safari, Opera or UC Browser.
  - Many arrive from a WhatsApp forward or a Google Maps listing, so treat every deep link as a possible first page.
  - These users live in Instagram Stories, Reels and WhatsApp Status, so those gestures are already second nature to them. Use them.

## 2. Experience principles

1. **Cinematic but instant.** Motion is the hook, never the gate. Real content is in the HTML from the first byte, and animation layers on top.
2. **Thumb-first.** Design for one-handed use: a bottom action bar, large tap targets, and swipe, hold and drag gestures that feel native. The top third of the screen is for looking, the bottom third for doing.
3. **Fabric is the hero.** Every effect should evoke silk, zari, thread, loom, drape and the unfolding of a saree on the counter, never generic tech. No particles, no neon, no glassmorphism.
4. **Addictive means rewarding, not manipulative.** Build the loop in section 6A.
   - Do use: discovery, beautiful reveals, playful tools, collecting, and things worth sharing with family.
   - Never use: fake timers, fake scarcity, fake reviews, autoplaying sound, pop-ups, interstitials or notification prompts.
5. **Every scroll pays off.** No dead screen-heights: each viewport delivers either a reveal, a tool or an action.
6. **Graceful degradation.** Three device tiers (section 8). Users who ask for reduced motion get a calm, complete site with the same content.

## 3. Tech stack (verified current, December 2026; use the latest stable versions)

**Framework and build**
- **React 19.3+ with TypeScript** in strict mode.
- **Vite 8** (Rolldown-based).
- **React Router v8.5+ in framework mode**, with `ssr: false` and `prerender` covering every route, including all dynamic store and collection paths.
  - This gives static HTML per page for SEO, hydrated on the client.
  - It needs Node 22.22+.
- **Route transitions:** use React 19.3's stable `<ViewTransition>` around `<Outlet>` in the root layout, and `addTransitionType` to choose the transition style.
  - Do not use React Router's `viewTransition` props or `useViewTransitionState`; they are deprecated as of 8.5.
  - Style the transitions with `::view-transition-*` CSS (section 6, "Page transitions").

**Styling**
- **Tailwind CSS v4.3+** via `@tailwindcss/vite`. Put design tokens in CSS with `@theme`; there is no `tailwind.config.js`.
- Use shadcn/ui only where an accessible primitive is genuinely needed (Drawer/Sheet, Dialog).

**Animation**
- **GSAP 3.15+** with `@gsap/react` (`useGSAP`) for scroll choreography: ScrollTrigger, SplitText, DrawSVG, MorphSVG, Flip and Observer.
  - The entire GSAP toolset, plugins included, is free for commercial use.
  - Register only the plugins you use, and use `gsap.matchMedia()` for tiers and reduced motion.
- **Lenis 1.3.30+** for smooth wheel scrolling on desktop only.
  - On touch devices keep native scrolling; do not enable `syncTouch`. Native momentum feels right on phones and saves battery.
  - Drive Lenis from the GSAP ticker and call `ScrollTrigger.update` on scroll.
- **Motion** (`motion/react`, v14) with `LazyMotion` + `domAnimation`, for gestures (drag, swipe, press), springs, layout and shared-element animation, and `AnimatePresence`.
- **CSS scroll-driven animations** (`animation-timeline: view()` / `scroll()`) for simple reveals, parallax and progress lines.
  - They run off the main thread and are now Baseline in every major engine: Chrome 115+, Safari 26+, Firefox 159+.
  - Guard them with `@supports (animation-timeline: view())` and fall back to a static state.
  - Prefer them to GSAP wherever they're enough.
- **WebGL2**, used only for the hero silk shader: raw WebGL2 or a tiny helper (under 10 KB), lazy-loaded on tier A only. No three.js and no WebGPU; they cost too much for this audience's phones.

**Fonts** (self-hosted via Fontsource, subset, `font-display: swap`)
- **Fraunces** (variable, with the SOFT and WONK axes) for huge English headlines. Animate its `wght` and `opsz` axes on scroll for "breathing" type.
- **Anek Latin** for UI text.
- **Anek Telugu and Anek Kannada** for script text that has to be real text.
- **Supergraphic script words are not font downloads.** `npm run supergraphics` uses `opentype.js` to convert the decorative Telugu and Kannada words (section 4) into SVG paths at build time. They then cost no font bytes and can be drawn with DrawSVG.

**Images and video**
- A `sharp` build script that outputs AVIF + WebP (+ JPEG fallback) at 480, 768, 1080 and 1440 widths, plus a 16-pixel blur placeholder (inlined as a data URI) and the dominant colour.
- Render through a single `<Picture>` component that always sets `width` and `height`, so there is no layout shift. While an image loads, show its dominant colour and blur, then fade it in with a 300 ms silk ease.
- Videos: `ffmpeg` (via `ffmpeg-static`) transcodes to H.264 MP4 at 720×1280, about 1.2 Mbps, muted, plus an AVIF poster.

**Do not add**
- jQuery or Bootstrap.
- Carousel or slider libraries (GSAP, Motion and CSS scroll-snap cover this).
- Lottie or Rive runtimes. Build loaders in SVG + CSS.
- three.js, React Three Fiber or WebGPU.
- Google Maps JavaScript API. Link out with Maps URLs instead.
- Cookie-setting analytics, chat widgets or any third-party script on the critical path.

## 4. Brand, art direction and motion system

**Brand**
- Umbrella name: `site.brandName` in `content/site.ts` (default "Shobha Sarees").
- Each store keeps its own signage name: "Shobha Kanchi Sarees" (Raichur, Adoni), "Shobha Sarees" (Kurnool, Nandyal) and "K. Shobha Sarees" (Anantapur).
- Present them as one family: "Shobha Sarees · Anantapur (K. Shobha Sarees)".
- **Monogram:** design an original monogram from a single continuous thread line that forms an "S" inside a temple-arch silhouette. It is used by the splash, the favicon, the PWA icons and the knot at the bottom of the page.

**Mood:** temple-town opulence meets modern fashion editorial (think Vogue India layouts). Deep, saturated silk colours on near-black and ivory, with gold zari as the light source. The home page alternates dark "night silk" scenes with ivory "morning cotton" scenes, so scrolling feels like turning pages of a lookbook.

**Palette tokens** (tune them, but keep WCAG AA for all text):

| Token | Hex | Colour |
|---|---|---|
| `--kumkum` | #B3122E | kumkum red |
| `--manjal` | #E8A317 | turmeric |
| `--mayil` | #0F5E7A | peacock blue |
| `--kili` | #3E8E41 | parrot green |
| `--rani` | #C2185B | rani pink |
| `--maroon` | #5A0F1E | maroon |
| `--zari` | #C9A44C | zari gold |
| `--ivory` | #F7F1E3 | ivory |
| `--ink` | #120B08 | near-black |

- Gold text on ink must pass AA. Use a lighter `--zari-text` (around #E2C47A) where needed and check it explicitly.
- `--accent` is a live CSS variable that the festival theme (S8) and the colour dial (S6) change at runtime.
- Never set body text on busy imagery; use a scrim or an ivory card.

**Typography**
- Huge editorial serif headlines: `clamp()` sizes up to about 22vw on mobile, tight leading, mixed italic and roman, words breaking out of the grid.
- Calm UI text, 16 px minimum.
- Telugu and Kannada words appear as decorative supergraphics: పట్టు (pattu, silk), ರೇಷ್ಮೆ (reshme, silk), శోభ / ಶೋಭಾ (Shobha), the greetings స్వాగతం / ಸ್ವಾಗತ (welcome), and పెళ్ళి / ಮದುವೆ (wedding) for the bridal scene.
- Mark every non-English string for review by a native speaker in `docs/DECISIONS.md`.

**Supergraphics** (all original, generated as SVG; no copied artwork)
- Temple-border (gopuram / rettai pettu) bands as section dividers. They "weave in" from both edges as they enter.
- Mango/paisley (mankolam) motifs.
- Kanchi checks as pattern fills.
- Kolam dot-grid drawings that draw themselves, used as section openers and on the 404 page.
- Oversized outline numerals ("05" stores, "19" weaves) that fill with silk colour on scroll.
- One continuous gold **zari thread** that runs down the whole home page and ties the scenes together.
  - It is a single SVG path whose `stroke-dashoffset` follows scroll progress.
  - It weaves behind and in front of content (two layers).
  - At the bottom it ties a knot (section 6, S9).

**Texture and icons**
- Subtle animated grain and a moving silk-sheen gradient in CSS (a `conic-gradient` with animated `@property` angles). No background videos except the reels.
- Thin-stroke custom icons: thread spool, shuttle, pin, phone, heart, loupe. For the chat button, use the official WhatsApp glyph as their brand guidelines allow.

**Motion tokens** (define once in `app/motion/tokens.ts` and as CSS variables; reuse everywhere)
- Easing:
  - `silk` = `cubic-bezier(0.22, 1, 0.36, 1)` for reveals
  - `drape` = `cubic-bezier(0.65, 0, 0.35, 1)` for scene changes
  - `thread` = `cubic-bezier(0.33, 0, 0.15, 1)` for line drawing
  - Motion springs: taps `{ stiffness: 260, damping: 26 }`; sheets `{ stiffness: 140, damping: 22 }`; swipe cards `{ stiffness: 320, damping: 30 }`
- Durations: micro 120–180 ms; UI 220–320 ms; reveals 500–800 ms; page transitions 450–600 ms. Scenes are scroll-linked.
- Stagger 40–70 ms, with at most 8 elements animating at once.
- Scroll:
  - Scrub 0.6–1.
  - Pin only one section at a time on mobile.
  - The home page's total pinned length must not exceed about 3.5 screen heights.
  - Never trap the user: a fast flick must always carry them past a scene.
- Choreography: one hero motion per viewport. Secondary motion stays at or below about 30% of its amplitude. Everything that enters also has a considered exit.

**Motion references** (study the timing and choreography only; take nothing else)
- Awwwards Sites of the Day in the fashion and e-commerce categories.
- Editorial scroll pacing: by-kin.com.
- Kinetic type that stretches and snaps on scroll: matvoyce.tv.
- Transitions that work like camera moves: uncommondesign.group.
- Instagram Stories and Reels, for gesture conventions.

## 5. Site map

| Route | Page |
|---|---|
| `/` | Home |
| `/stores` | All stores |
| `/stores/:town` | One store (raichur, adoni, kurnool, nandyal, anantapur) |
| `/collections` | All collections |
| `/collections/:slug` | One collection |
| `/bridal` | Bridal |
| `/discover` | Saree Swipe: a full-screen swipe deck |
| `/visit` | Plan your visit / nearest store |
| `/shortlist` | Saved sarees ("My trunk") |
| `/care` | Saree care and the "Before you buy" checklist |
| `/about` | Our story |
| `/offline` | Offline fallback |
| 404 | Not found (a kolam that draws a lost thread back home) |

## 6. Home page, scene by scene (the signature experience)

### 6A. The loop that makes it addictive

Design every scene to serve this loop, and say in `docs/STORYBOARD.md` which step each scene serves:

1. **Hook:** the splash, the living silk hero and kinetic type.
2. **Wonder:** the thread map, the loom and the bridal trunk. Big, beautiful reveals.
3. **Play:** the Weave Lens, the colour dial, Saree Swipe and the quiz. Tools that respond instantly to the thumb.
4. **Collect:** hearts fill "My trunk", which visibly fills as you save sarees (a small trunk icon in the bottom bar with a count and a gold-thread fill).
5. **Share:** a beautiful share card for the family WhatsApp group.
6. **Visit:** the nearest store is one tap away, everywhere.

Give returning visitors a reason to come back, with real content only:
- **"Saree of the day":** a deterministic daily pick from the catalogue (seeded by date).
- The **stories rail**, showing what's new in store.
- The current **festival edit**.

### S0 Splash: "the thread"

- Inline the splash in the root HTML (HTML + CSS only, at most about 3 KB) so it paints before any JavaScript.
- Sequence:
  1. A single zari-gold thread draws across the ink screen (SVG `stroke-dashoffset`).
  2. It loops into the Shobha monogram, with a soft sheen sweeping across it.
  3. The screen parts like a pallu pulled aside (two panels with `clip-path`, and a zari edge on the leading border) to reveal the hero, which is already rendered underneath.
- Timing:
  - First visit in a session: 1.6 s or less in total, and a tap anywhere skips it.
  - Reload or return within the session (checked with `sessionStorage` in try/catch): a 300–500 ms monogram pulse only.
  - `prefers-reduced-motion`: no splash at all.
- The splash is `position: fixed` over content that is already rendered, so it causes no layout shift.
- Never delay or hide the hero image behind a JavaScript-triggered fade; that wrecks LCP.
  - The hero image is in the HTML, eager, with `fetchpriority="high"`.
  - Any entrance effect on it uses CSS `@keyframes` that start on first render.
- **Navigation loading:** while a route loads, the zari thread runs as a slim progress line at the top (React Router navigation state), with a tiny shuttle riding its tip.
- **Installed-app pull-to-refresh:** in standalone display mode only, a custom pull-to-refresh where a thread spool winds as you pull and spins while refreshing. Leave the browser's native pull-to-refresh alone in normal tabs.

### S1 Hero: "the unfurling pallu"

- A full-bleed portrait (9:16) saree image: the most beautiful one available (section 11).
  - **Tier A:** a WebGL2 silk shader over the image, with a gentle cloth ripple (layered sine displacement plus a noise texture) and an anisotropic specular sheen that follows the finger, the scroll and, after opt-in, device tilt. Cap it at 30 fps while idle and stop it entirely when off-screen.
  - **Tiers B and C:** a CSS Ken Burns drift plus a moving sheen gradient.
- A kinetic SplitText headline, e.g. "Five towns. One family of silk."
  - Lines rise out of a mask with the `silk` ease.
  - A cycling script word sits behind it: పట్టు → ರೇಷ್ಮೆ → Silk, morphing with MorphSVG.
  - Fraunces' weight breathes slightly with scroll.
- CTAs:
  - Primary: "Find your nearest Shobha", which opens the store picker.
  - Secondary: "See the collection".
- As you scroll away, the hero image scales down into a card and hands over to the next scene with a Flip-style shared move. Don't just let it scroll off.

### S2 Stories rail: "New at the store"

- Directly below the hero sits an Instagram-style row of rings: one per store, plus "Bridal" and "Saree of the day".
- Tapping a ring opens a full-screen story viewer:
  - progress bars at the top
  - tap left or right to move, hold to pause, swipe down to close
  - each story frame has "Ask on WhatsApp" and "Directions"
- The content comes from `content/stories.ts`: image or video, store, date and caption.
  - Stories older than 30 days drop off automatically.
  - Until real stories exist, build them from featured catalogue items.
- Seen rings turn from gold to grey (stored in `localStorage`).

### S3 "The thread that connects us": the stores

- An original, stylised SVG illustration of the region with the five towns, drawn as a hand-embroidered map with stitched rivers (Tungabhadra, Krishna) and the Karnataka–Andhra border. Use no map tiles.
- On scroll, a gold thread draws Raichur → Adoni → Kurnool → Nandyal → Anantapur (DrawSVG + ScrollTrigger scrub, pinned for about 150vh on mobile).
- Each pin blooms like a flower as the thread reaches it, and the town's name appears in its own script.
- An oversized "05" outline numeral fills with silk colour as the thread progresses.
- Tapping a pin opens that store's bottom sheet:
  - signage name and photo
  - live "Open now · closes 9 PM" (computed in IST from the store's hours)
  - Directions, Call and WhatsApp buttons
  - "View store"
- A "Nearest to me" button:
  - requests geolocation only when tapped
  - computes the haversine distance on the device
  - never sends the location anywhere
  - animates the thread from "You" to the nearest store, with the distance in km

### S4 "The loom": collections

- A pinned horizontal track of weave cards that moves like a shuttle across a loom (collection list in section 11).
  - Warp threads (thin vertical lines) sit behind the cards and vibrate slightly as cards pass.
  - Cards tilt and skew slightly with scroll velocity, clamped to 6°.
  - Colour swatches drift off each card.
- The next card always peeks in at the screen edge.
- Tapping a card triggers a shared-element expansion (`<ViewTransition name>` on the image) into the collection page.

### S5 Drape reels

- A full-screen vertical snap feed (CSS scroll-snap) of 6–10 short, muted, vertical drape videos.
  - Each shows its poster first.
  - Videos play inline only when at least 60% is visible, and pause otherwise.
  - Only metadata loads until a video is the next one up.
  - Until real videos exist, make reels from catalogue stills with a slow Ken Burns pan and a sheen sweep, so the feed is never empty.
- Overlay on each reel:
  - weave name
  - store-availability chips
  - a heart (adds the saree to the shortlist); a double-tap on the video hearts it too, with a gold heart burst
  - "Ask on WhatsApp", with a prefilled message naming the saree
- Escaping the feed is always one flick away. It is a section of the page, not a trap; a "Skip reels ↓" chip stays visible.

### S6 "Play with silk": the colour dial and the Weave Lens

- **The colour dial ("Rang"):** a half-circle rotary dial of silk swatches at the bottom of the screen.
  - Drag it with the thumb, with Motion drag, inertia and snapping to each colour.
  - Each detent fires `navigator.vibrate(4)`.
  - Rotating it re-tints `--accent` across the page and live-filters a masonry grid of catalogue items above it to that colour family, using the dominant colours from the import.
  - Items reorder with a Flip animation.
  - "See all {colour} sarees" deep-links to `/collections?colour=…`.
- **The Weave Lens:** press and hold any product image anywhere on the site.
  - A circular gold-rimmed loupe appears above the thumb and magnifies the 1440 w image 2.5×, following the finger, so people can inspect zari and borders.
  - A light haptic tick fires when it opens.
  - Show a one-time hint ("Hold to see the zari up close") on the first product image, then never again.
  - Tier C gets a tap-to-zoom dialog instead.

### S7 Bridal: "the wedding trunk"

- A wooden trunk illustration (original SVG) whose lid opens on scroll. Layered sarees fold out of it in a parallax collage of bridal drapes and fabric close-ups.
- పెళ్ళి / ಮದುವೆ supergraphics sit behind.
- Optional gold-foil shimmer on device tilt, enabled only after the user taps "Turn on shimmer" (iOS requires a permission prompt). Otherwise use a slow CSS sheen.
- CTA: "Plan a bridal visit". This opens WhatsApp with a prefilled message ("We're shopping for a wedding on {date}; which day is best to visit {store}?") and a native date picker.

### S8 "Find your saree", Saree Swipe and the shortlist

- **The quiz:** three swipeable question cards.
  - occasion: wedding, festival, office or daily
  - colour family: tap swatches
  - budget band: the bands in section 0
- **The result:**
  - three weave suggestions, revealed one at a time like sarees being unfolded on the counter
  - the nearest store
  - "Share with family on WhatsApp"

  This runs entirely client-side, with its logic in `content/quiz.ts`.
- **Saree Swipe teaser:** a stacked deck of three cards that you can flick right here; "Keep swiping" opens `/discover`.
- **The shortlist ("My trunk")**, filled by hearts anywhere on the site:
  - Saved in `localStorage`, wrapped in try/catch.
  - Shown at `/shortlist`.
  - **Share card:** "Share my trunk" generates a 1080×1920 image on a `<canvas>`: a collage of the saved sarees, the monogram, the nearest store's name and a QR code back to the shortlist. Share it with the Web Share API Level 2 (`navigator.share({ files })`) so it can go straight to WhatsApp chats and Status. Fall back to downloading the image plus a text share of the link.
  - A big-image "Show at the counter" view (full-screen, brightness-friendly ivory background, item refs in large type), so staff can find what the customer liked.
  - The shortlist link encodes the item ids in the URL, so a family member opening it sees the same trunk.

### S9 Festival edit, visit CTA and footer

- **Festival edit** (config-driven): `content/festivals.ts` switches by date between Sankranti, Ugadi, Varalakshmi Vratham, Dasara, Deepavali and wedding season.
  - Each festival sets the accent colour, hero line, featured collection and a festival supergraphic (kite, mango leaves, lamps and so on).
  - There is a default theme for the rest of the year.
  - A countdown to the festival is allowed, because it's real. Fake sale timers are not.
- **Visit CTA:** a "Come feel the silk." headline with a big button per town, each showing open-now status and distance (once known).
- **The knot:** when the zari thread reaches the bottom of the page, it ties a small knot that morphs into the monogram, with "You've met all five stores".
- **Footer:**
  - all five stores with address, hours, phone and a Maps link
  - a "Brands we carry" marquee ribbon
  - "Before you buy" and care links
  - social icons only if real handles are configured

### Persistent UI

- **Bottom action bar** on mobile: Nearest · Call · WhatsApp · My trunk.
  - It appears after the hero, hides on scroll down and returns on scroll up.
  - It respects `env(safe-area-inset-bottom)`.
- The zari-thread scroll-progress line along the top.
- **Tactile feedback:**
  - a spring press-scale (0.96) on every tappable element
  - a gold ripple from the tap point
  - `navigator.vibrate(8)` on key taps where supported (Android Chrome), silently skipped elsewhere
- **Page transitions:** the default route transition is a "pallu wipe": the new page is revealed by an angled `clip-path` sweep with a thin zari edge (`::view-transition-new(root)`), 500 ms, `drape` ease. Card-to-page moves use named shared elements instead. Reduced motion gets a 150 ms crossfade.
- **Something to discover:**
  - the next card always peeks in at the screen edge
  - long-pressing the monogram in the header draws a kolam
  - the knot at the bottom of the page

## 7. Other pages

Every inner page opens with its own small signature moment, so no page feels like a template.

### /stores and /stores/:town

- Hero photo and signage name. The town name is set as a giant supergraphic in its local script.
- Address and a full hours table with the open-now state.
- Directions, Call and WhatsApp buttons.
- A landmark line, e.g. Nandyal: "on Byrmal Street, the silk street"; Kurnool: "Gandhi Nagar, opposite the Zilla Parishad office lane".
- "In this store": the collections it carries.
- A local greeting in Kannada or Telugu.
- A link to the store's Google Maps listing for photos and reviews.
- ClothingStore JSON-LD.

### /collections and /collections/:slug

- **/collections:** an index where each weave appears as a fabric swatch. Filter by colour (the dial) and by occasion.
- **/collections/:slug:**
  - A weave story: origin, fabric, zari and border style, how to recognise it, and care tips.
    - Write general, accurate craft information only.
    - Make no claims about this business that the content files don't state.
  - A gallery of catalogue items for that weave, filterable by colour, in a masonry layout. Each item has:
    - "Available at" store chips (or "Available to order at any Shobha store")
    - a heart
    - the Weave Lens
    - a WhatsApp enquiry that names the item

### /discover (Saree Swipe)

- A full-screen card stack fed from the catalogue, with Motion drag and springs:
  - swipe right to heart
  - swipe left to skip
  - swipe up to "Ask on WhatsApp"
  - buttons that do the same, for accessibility
- The cards rotate with the drag and show a gold heart or a grey cross stamp as you swipe.
- After every 10 cards, show a "Your trunk so far" interstitial card with a share button. It's part of the deck, not a pop-up.
- Endless: when the deck runs out it reshuffles, with a "You've seen everything; come see more in store" card first.

### /visit

- The nearest-store finder.
- A landmark and parking tip per store. For example, Nandyal's street is narrow, so recommend two-wheelers or walking from the main road.
- Festival-hours notes from the content files.
- The "Plan a bridal visit" WhatsApp flow.

### /care

- Care cards per fabric (silk, soft silk, cotton, zari, embellished), with "Before you buy" questions.
- General guidance only. The owner's own policy goes in `content/promise.ts` and shows only when it's filled in.

### /about

- Placeholder copy only, clearly marked `TODO`. The owner will supply the family story, years and photos.
- Never invent founders, dates, awards or milestones.

## 8. Performance and device tiers (non-negotiable)

**Targets** (75th percentile, mobile)
- LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1.
- Lighthouse mobile on every route: Performance ≥ 90; Accessibility, SEO and Best Practices ≥ 95.

**Budgets** (enforced by `scripts/budgets.ts` in CI)
- Initial-route JS ≤ 180 KB gzipped.
- Hero image ≤ 120 KB (AVIF, 1080 w).
- Initial fonts ≤ 120 KB, subset. Script supergraphics are SVG paths, not fonts.
- The WebGL module ≤ 15 KB gzipped.
- Every heavy module (WebGL, story viewer, reels, colour dial, Swipe, quiz, bridal trunk, share card) is lazy-loaded when it nears the viewport, using `IntersectionObserver` with a 1-viewport margin.

**Device tiers:** decide once at startup and set `<html data-tier="a|b|c">`.

| Tier | Who | What they get |
|---|---|---|
| A | ≥ 6 logical cores, `deviceMemory` ≥ 6 where available, no Save-Data, no reduced-motion preference, and a WebGL2 context that creates successfully | WebGL shader and full scroll choreography |
| B | Mid-range devices | Everything except WebGL; at most one pinned scene active |
| C | Low-end devices, Save-Data, `effectiveType` 2g/3g, or `prefers-reduced-motion` | No pinning or scrub; videos are tap-to-play; simple fades; identical content |

- Also downgrade one tier at runtime if the first 3 seconds of scrolling show more than 5 long animation frames over 50 ms (Long Animation Frames API, where supported).

**Rules**
- Animate only `transform` and `opacity`, and use `filter` sparingly.
- Pause off-screen videos, ScrollTriggers and the shader.
- Use `content-visibility: auto` on below-the-fold sections.
- Keep third-party scripts out of the critical path.
- Preconnect only to what the page actually uses.
- Use passive listeners only; no scroll listeners where CSS scroll timelines or ScrollTrigger will do.

**Testing**
- Chrome DevTools at 4× CPU slowdown and Slow 4G.
- A real mid-range Android phone.
- iPhone Safari.
- A quick smoke test in Opera and UC Browser.

## 9. Accessibility

- WCAG 2.2 AA throughout.
- Semantic landmarks and a "Skip to stores" link.
- Meaningful alt text for every image, sourced from the content files.
- Tap targets of at least 44×44 px.
- Visible focus states (a zari outline).
- Labels on video controls.
- Every gesture has a button equivalent: swipe, hold-to-zoom, the dial and story navigation.
- Reduced motion respected everywhere: `gsap.matchMedia()`, Motion's `useReducedMotion`, and CSS media queries.
- The splash, the stories and the reels can always be skipped.
- Check gold-on-dark contrast explicitly.

## 10. SEO, local search and sharing

**Meta tags:** per-route title, description, canonical, Open Graph and Twitter tags via React Router `meta` exports.
- Generate a 1200×630 OG image per store and per collection at build time (satori + resvg, or sharp with SVG): ink background, zari border, monogram and the store or weave name. These are what people see when a link is forwarded on WhatsApp, so make them gorgeous.
- Titles that match local search, e.g. "Shobha Sarees, Nandyal · Silk & Pattu Sarees on Byrmal Street".

**JSON-LD**
- Organization on the home page, with all five stores as `subOrganization` or `department`.
- On each store page, `ClothingStore` (a LocalBusiness subtype), with:
  - `name`, `alternateName` (the signage name), `image`, `address` (PostalAddress), `geo`
  - `telephone` (only when present)
  - `openingHoursSpecification`, `url`
  - `hasMap`: the store's Google Maps URL with its place ID
- BreadcrumbList on inner pages.
- No Review or AggregateRating markup about our own stores.

**Crawl files:** generate `sitemap.xml` and `robots.txt` at build time.

**Link formats** (build them from `content/stores.ts`; never hand-type them)
- Maps place: `https://www.google.com/maps/search/?api=1&query=<lat>%2C<lng>&query_place_id=<placeId>`
- Directions: `https://www.google.com/maps/dir/?api=1&destination=<lat>%2C<lng>&destination_place_id=<placeId>`
- WhatsApp: `https://wa.me/<country code + number, digits only>?text=<URL-encoded message>`
  - Template: "Namaste! I saw {item name} ({weave}, ref {item id}) on your website and would like to know more." The ref lets staff find the catalogue item.
- Phone: `tel:+91XXXXXXXXXX`
- Share: the Web Share API (with files where supported), falling back to copy-link with a toast.

**Owner to-do list:** write `docs/GOOGLE_PROFILE_CHECKLIST.md` with the steps to strengthen each store's Google Business Profile:
- consistent names
- phone numbers
- hours for Raichur
- photos
- a website link to `/stores/<town>`
- adding the Kurnool and Adoni phone numbers

## 11. Content and data (editable without touching components)

**Files**

| File | Contents |
|---|---|
| `content/site.ts` | brandName, domain (`TODO`), default language, social handles (empty) |
| `content/stores.ts` | the five stores |
| `content/collections.ts` | weaves and categories |
| `content/festivals.ts` | festival themes and dates |
| `content/quiz.ts` | quiz logic |
| `content/stories.ts` | stories for the rail |
| `content/promise.ts` | the owner's exchange and care promise (`TODO` until supplied) |
| `content/suppliers.ts` | the brands and dealers we retail: name, logo (optional), credit line, catalogue pages and `permission` (`"granted" \| "pending"`) |
| `content/catalogue.csv` | one row per catalogue item, written by the import script and edited by the owner: name, weave, colours, supplier, stores that stock it, in store or on order, featured, source URL |
| `content/images.json` | image manifest: slot id, file, alt text, credit, licence, source URL, aspect ratio |
| `content/i18n/` | UI strings |

### Stores

Hours and coordinates come from the stores' current Google listings (retrieved 4 December 2026; see `Brief2.md`).

| id | Town | Signage name | Address | Phone | Hours | Lat, Lng | Google place ID | Greeting |
|---|---|---|---|---|---|---|---|---|
| raichur | Raichur, Karnataka | Shobha Kanchi Sarees | MPL No. 12-10-97, Santoshi Hub, Siya Talab Road, Gandhi Chowk, Raichur 584101 | TODO | TODO | 16.2081958, 77.352582 | ChIJnTCGeQnXyTsRY7tlDVebevc | Kannada |
| adoni | Adoni, Andhra Pradesh | Shobha Kanchi Sarees | D.No. 18-651 & 652, Municipal Main Road, near New Mummy Daddy readymade showroom, Havanapet, Shakthi Gudi, Adoni 518301 | TODO | Mon–Sat 9:30–21:30; Sun 9:30–19:00 | 15.6221603, 77.272963 | ChIJu6qK7IZNtjsR7Znd8dQuAp4 | Telugu (Kannada secondary) |
| kurnool | Kurnool, Andhra Pradesh | Shobha Sarees | Abdullah Khan Estate Lane, Gandhi Nagar, Kurnool 518001 | TODO | Daily 9:30–21:00 | 15.8296514, 78.039719 | ChIJD08BYV7ntTsR3GoH9YiX1Bk | Telugu |
| nandyal | Nandyal, Andhra Pradesh | Shobha Sarees | 3/202, Byrmal Street, Telugu Peta, Nandyal 518501 | +91 94402 51581 | Daily 9:15–21:15 | 15.4888737, 78.4862845 | ChIJFyci-FCttTsRl51qI9nnLBc | Telugu |
| anantapur | Anantapur, Andhra Pradesh | K. Shobha Sarees | D.No. 14/1, Shop Nos. 21–24, Ground Floor, Raghuveera Towers, Subhash Road, Kamalanagar, Anantapur 515001 | +91 85542 76374 | Daily 9:00–21:00 | 14.679418, 77.5998952 | ChIJ1dtedJVLsTsRNmZexi_DIvg | Telugu |

- WhatsApp numbers: TODO for all five (see the fallback in section 0).
- When a phone, WhatsApp number or hours entry is TODO, hide it. Never show a broken link.
- Landmarks and parking:
  - Nandyal: Byrmal Street, the town's silk-saree street; the street can't take a car.
  - Kurnool: the Gandhi Nagar–Vinayak Ghat shopping area.
  - Anantapur: Raghuveera Towers, Subhash Road.

### Collections

A starter list; edit it in `content/collections.ts`. Give each weave its typical colours, used for placeholders, swatches and the loom.

- Kanchipuram pattu (Tamil Nadu)
- Dharmavaram silk (Andhra Pradesh, near Anantapur)
- Gadwal (Telangana)
- Banarasi (Varanasi)
- Pochampally ikat (Telangana)
- Uppada (Andhra Pradesh)
- Mangalagiri (Andhra Pradesh)
- Venkatagiri (Andhra Pradesh)
- Ilkal (Karnataka)
- Mysore silk (Karnataka)
- Paithani (Maharashtra)
- Chanderi (Madhya Pradesh)
- Fancy & designer (kundan and moti work)
- Jaipuri prints
- Cotton & daily wear
- Bridal
- Lehengas
- Dress materials
- Readymades
- Kids' wear

### Images: what fills every slot

The site must look finished on day one, with real-looking sarees and not grey boxes. Fill each slot from the first source available in this order:

1. **The owner's own photos and videos**, from `content/photos/` and `content/videos/`.
2. **Dealer catalogue files**, from `content/catalogues/<supplier-id>/` (images or PDFs, such as the catalogues dealers send on WhatsApp).
3. **Supplier catalogue pages:** the online catalogue pages listed for each supplier in `content/suppliers.ts`, plus any URLs in `content/catalogues/<supplier-id>/sources.txt`.
   - The stores retail these brands, and the brands publish these images so retailers and customers can see the sarees.
   - Show them with the brand's own marks intact, and caption each one "{Brand} collection · colours may vary, see it in store".
   - Each supplier carries a `permission` field. While it is `"pending"`, the images still show, and `docs/DECISIONS.md` and the handover remind the owner to get each dealer's OK.
   - A single flag, `site.showSupplierImages`, turns them all off at once.
4. **Free-licence stock photos for mood and hero slots only** (never presented as our products). `npm run fetch:stock` downloads hand-picked images from Pexels or Unsplash, whose licences allow commercial use.
   - Choose them yourself from web searches: silk saree drapes, zari close-ups, Kanchipuram borders, Indian weddings, handloom.
   - Record the photographer, licence and source URL in `content/images.json`.
   - Pick the best 9:16 image you can find for the hero; it is the most important image on the site.
5. **Generated placeholders** for anything still empty: SVG/CSS "silk swatches" in each weave's typical colours, with a woven texture and a zari border. In development mode, label each one subtly with its slot id.

**Never use images from other retailers' websites** (for example other saree shops or marketplaces' own photography). Use only the brands we carry, free-licence stock and our own photos.

**The catalogue import.** Build `npm run import:catalogue`, which:
- extracts page images from PDF catalogues
- downloads images from the listed catalogue pages and URLs, one request at a time with a short delay, honouring robots.txt, keeping each source URL
- drops duplicates (perceptual hash) and tiny or logo-only images, and runs every image through the sharp pipeline
- reads dominant colours for the colour dial, filters and swatches
- guesses each item's name and weave from file names, page titles and alt text
- writes rows to `content/catalogue.csv`, never overwriting rows that have been edited by hand (track this with a `locked` column, or a hash of the row)

Run the import during the build so the site ships with real catalogue imagery. Aim for at least 60 items across at least 8 weaves. If a source blocks or fails, log it and move on.

**Availability:** every catalogue item defaults to "Available to order at any Shobha store". Items marked as in store in the CSV show store chips instead.

**Brands we carry:** a ribbon in the footer and on `/collections` shows each supplier's logo, or its name when there's no logo.

**Shot list.** Write `docs/PHOTO_SHOT_LIST.md`, listing every non-catalogue image and video slot with:
- aspect ratio and minimum resolution
- what to shoot: shopfronts at golden hour, interiors, macro shots of zari and borders, sarees draped on mannequins, staff unfolding a saree on the counter (the signature shot), bridal set-ups, 6–10 s vertical drape videos, and a 10 s vertical "saree unfolding" video for the hero
- tips for shooting on a phone: daylight, a plain backdrop, a steady hand, portrait orientation
- file naming, so the owner can drop files into `content/photos/<slot>.jpg` and `content/videos/<slot>.mp4` and rebuild

### Suppliers (seed list)

Well-known brands and wholesalers whose catalogues the stores use. Seed `content/suppliers.ts` with them (all `permission: "pending"`) and run the catalogue import against their catalogue pages. The list can be edited at any time.

| id | Supplier | Type | Known for | Catalogue or contact page |
|---|---|---|---|---|
| laxmipati | Laxmipati Sarees, Surat | National brand with a dealer network | Printed, fancy and designer sarees | https://laxmipati.com (catalogue listings: https://www.textileinfomedia.com/Laxmipati-Sarees) |
| vipul | Vipul Fashions, Surat | Brand that distributes across India | Printed, fancy and designer sarees; salwar suits | https://corporate.vipulfashions.com/brands |
| rajtex | Rajtex, Surat | Brand whose catalogues circulate through Surat wholesalers | Tissue, khadi and silk weaving sarees | Example reseller listing: https://www.textileinfomedia.com/fashion-bazar-india/elegant-heavy-rajtex-saree-catalog (get files from Rajtex's own distributor) |
| apco | APCO (Andhra Pradesh State Handloom Weavers' Co-operative Society) | Government handloom brand | Dharmavaram silk and other Andhra handlooms | https://apcohandlooms.com/product-category/sarees/silk-sarees/dharmavaram-silk/ |
| ksic | KSIC Mysore Silk (Karnataka Silk Industries Corporation) | Government brand; own outlets and authorised dealers | Genuine Mysore silk, carrying the KSIC mark | http://www.ksicsilk.com |
| vandana | Vandana Sarees, Varanasi | Banarasi manufacturer supplying retailers | Banarasi silk sarees and fabrics | https://vandanasarees.com/pages/saree-manufacturer |
| lakshaya | Kanchipuram Lakshaya Silks | Kanchipuram wholesaler | Kanchipuram silk sarees | https://www.textileinfomedia.com/kanchipuram-lakshaya-silks |
| cvr | CVR Silk Sarees, Dharmavaram | Manufacturer and wholesaler | Dharmavaram and Uppada pattu, soft silk | https://www.textileinfomedia.com/cvr-silk-sarees |
| handloomall | Handloomall, Pochampally | Ikat manufacturer | Pochampally ikat silk and cotton sarees | https://m.indiamart.com/handloomall |

### Truthfulness rules

- No invented testimonials, ratings, founding years, awards, "largest" or "since" claims, "Silk Mark" or "handloom" claims, discounts or stock counts.
- Use protected weave names (many are GI-registered, e.g. Kanchipuram silk, Mysore Silk, Dharmavaram, Pochampally ikat, Banarasi) only for genuine pieces. Describe powerloom or blended lookalikes by their fabric instead (e.g. "soft silk with a temple border").
- KSIC Mysore Silk and APCO items may carry those names only when they come from those suppliers.
- Use clearly marked `TODO` placeholders instead of guessing.
- For reviews, link to each store's Google Maps listing.

## 12. The award self-review (run after every visual milestone)

1. **Capture.** Playwright, in a mobile Chrome emulation:
   - screenshots of every scene and route at 390×844 and 360×800
   - a `recordVideo` of a full home-page scroll at each size
   - a run with 4× CPU throttling, recording Long Animation Frames
2. **Look.** Open the screenshots and review them critically, as a jury would. Is every viewport a composition you'd frame? Is the type daring? Does anything look like a template?
3. **Score.** Write `docs/REVIEW.md`, giving each milestone a score from 1 to 10 for each Awwwards criterion with one line of evidence:
   - Design
   - Usability
   - Creativity
   - Content
   - Mobile
   - Performance

   Anything under 8 gets a concrete fix, which you then make.
4. **Feel.** Check that every tap answers within 100 ms with visible feedback, every gesture has momentum, and nothing pops in without an entrance.
5. **Repeat** until all scores are 8 or higher.

## 13. Milestones and acceptance checks

### M1 Foundation

Build:
- the React Router v8 framework scaffold with prerendering
- Tailwind v4 tokens, fonts and the supergraphics script
- the content files, the `<Picture>` image pipeline, `npm run import:catalogue` and `npm run fetch:stock`, run once for real
- the layout shell, all routes, and the bottom action bar

Check:
- every route prerenders to real HTML
- the blank shell scores Lighthouse mobile ≥ 95
- re-running the catalogue import never overwrites rows that have been edited by hand
- the catalogue has at least 60 items, or the reasons it doesn't are logged in `docs/DECISIONS.md`

### M2 Splash, hero and page transitions

Build:
- the inline splash, including the first-visit, return and reduced-motion variants
- the hero with tiered effects, including the WebGL silk shader
- the SplitText headline and the navigation progress line
- the pallu-wipe route transition

Check:
- the LCP element is the hero image or headline, and LCP ≤ 2.5 s on 4× CPU + Slow 4G
- the splash is skippable and causes zero CLS
- the shader holds 60 fps on tier A and never loads on B or C

### M3 Stores and stories

Build:
- the stories rail and story viewer
- the thread-map scene and store sheets
- the store pages and open-now logic (IST)
- "Nearest to me"
- JSON-LD, and the Maps, WhatsApp and tel links

Check:
- every link works for all five stores
- buttons with missing data stay hidden
- Google's Rich Results Test passes on each store page
- open-now is correct for edge times (just before opening, just after closing, Adoni on a Sunday), covered by unit tests

### M4 Collections, loom and play

Build:
- the loom scene
- the collection pages and shared-element transitions
- the colour dial and the Weave Lens

Check:
- no long tasks over 50 ms during scroll on tier B
- the tier C layout is static and complete
- the Weave Lens follows the finger at 60 fps

### M5 Reels, bridal, quiz, Swipe, shortlist, share card and festival theming

Check:
- videos never autoplay on tier C
- the quiz, Swipe and shortlist work offline
- WhatsApp share messages are correctly encoded
- the share card renders correctly, with Telugu and Kannada glyphs, and shares as a file on Android Chrome

### M6 PWA and polish

Build:
- the manifest: name, short_name, theme and background colours (ink), and icons including a maskable icon. Android builds its launch splash from this.
- for iOS: `apple-touch-icon` plus `apple-touch-startup-image` for common iPhone sizes. Without them iOS shows a white screen at launch. Since iOS 26, sites added to the Home Screen open as web apps by default.
- a service worker for the offline shell, with the `/offline` page, cached recently viewed images and the shortlist available offline
- the custom pull-to-refresh, in standalone mode only

Check:
- the site is installable
- the offline page works

### M7 QA and handover

Build:
- the accessibility audit
- a cross-browser pass
- performance budgets enforced in CI (a GitHub Actions workflow that runs the build, the budgets, Playwright and Lighthouse CI)
- Playwright smoke tests: every route renders, CTA `href`s are correct, no console errors
- `docs/GOOGLE_PROFILE_CHECKLIST.md`
- a `README.md` covering how to edit content, add photos, videos and stories, change festival themes, run the catalogue import, and deploy `build/client` to a static host (Netlify, Cloudflare Pages or Vercel) with the SPA fallback React Router's docs describe

Check:
- the tests and the CI budgets pass
- the final `docs/REVIEW.md` scores are all 8 or higher

## 14. Definition of done

- On a mid-range Android phone, a first-time visitor who arrived from a WhatsApp link:
  1. sees the thread splash
  2. lands on a living silk hero
  3. taps a story
  4. watches the gold thread link all five towns
  5. browses the loom and reels
  6. spins the colour dial and holds a saree up close with the Weave Lens
  7. swipes and saves three sarees
  8. shares the trunk card to the family WhatsApp group
  9. taps Directions to the nearest store

  All of this happens without a stutter, inside the performance budgets.
- With reduced motion turned on, the same journey works calmly with nothing missing.
- Every fact on the site comes from the content files, and every unknown fact is a visible `TODO` in development, never a guess.
- When you show it to someone, the first thing they say is "Whose website is this?"
