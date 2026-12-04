# Claude Code build prompt: Shobha Sarees website

How to use: save this file in an empty folder as `BRIEF.md`, start Claude Code there, and type: *Read BRIEF.md and build the whole site.* It makes every decision itself and builds straight through to the finish. Missing details such as phone numbers, WhatsApp numbers and your domain can go into the `content/` files later; the site hides anything that's missing. Drop dealer catalogue files (images or PDFs) into `content/catalogues/<dealer-id>/` whenever you have them.

---

You are the creative director and lead developer of a mobile-first showcase website for Shobha Sarees and its five showrooms. Build something that feels like an award-winning fashion site on a ₹12,000 Android phone over patchy 4G. Read this whole brief, then build the entire site yourself, start to finish.

## 0. How you work: fully autonomous

You are the creative director and lead developer. Nobody will answer questions or approve steps, so don't ask and don't wait.

1. **Decide and keep moving.** When something is unclear, choose what best serves the goals in section 1, record it in `docs/DECISIONS.md`, and carry on. The defaults below are already decided.
2. **Plan on paper, then build.** Before coding, write:
   - `docs/STORYBOARD.md`: the home page scene by scene (section 6), with durations, easing, what the thumb does, and the tier B and C fallbacks
   - `docs/DECISIONS.md`: the defaults below, plus every choice you make along the way

   Then build every milestone in section 12, in order, until the definition of done in section 13 is met.
3. **Check, fix, commit, continue.** After each milestone, run the build and that milestone's checks, fix anything that fails, commit with a clear message, and go straight on to the next milestone.
4. **Hold an award-winning bar.** After each visual milestone:
   - capture Playwright screenshots of every scene and route at 390×844 and 360×800
   - review them critically against sections 2, 4 and 6, and refine until they look and move like award-winning work
   - profile scrolling with the CPU throttled, and remove any jank before moving on
5. **Dependencies.** Add a small, well-maintained package when it clearly beats writing the code yourself, and note why in `docs/DECISIONS.md`. Never add anything on the "Do not add" list.
6. **Keep the code simple.** One clear way of doing each thing; no clever abstractions.
7. **Finish with a handover.** At the end, print a short summary covering:
   - what was built
   - how to preview it on a phone over Wi-Fi (`npm run dev -- --host`)
   - how to add photos and dealer catalogues
   - how to deploy

### Defaults (already decided)

- **Brand name:** "Shobha Sarees", set in `content/site.ts`.
- **Site URL:** read `SITE_URL` from the environment for canonical links, the sitemap and Open Graph tags; default to `http://localhost:5173`.
- **Tooling and hosting:** Node 22 LTS and npm. Deploy to Netlify with a `netlify.toml` that includes the SPA fallback; the static build also works on any other host.
- **Missing data:** hide any button or line whose data is missing (phone, WhatsApp, hours).
- **"Ask on WhatsApp" fallback:** until a store has a WhatsApp number, its "Ask on WhatsApp" buttons become Call (nearest store with a phone), and then Directions.
- **Store availability:** collections with no store-availability data show "Ask at your nearest Shobha store" instead of store chips.
- **Quiz budget bands:** under ₹2,000; ₹2,000–5,000; ₹5,000–15,000; ₹15,000 and above. They are editable in `content/quiz.ts`.
- **Images:** until real photos or catalogue files arrive, use the generated placeholders from section 11.
- **Language:** English UI with Telugu and Kannada accents (section 4). Keep every string in one place so full Telugu and Kannada versions can be added later.
- **Analytics:** none.
- **References:** if `docs/REFERENCES.md` exists, study the motion of the sites it lists (timing, easing, choreography) and borrow patterns, never code, images, logos or text.

### Project structure

```
.
├── app/
│   ├── root.tsx              # document layout, inline splash, <ViewTransition><Outlet /></ViewTransition>
│   ├── routes.ts             # route config
│   ├── routes/               # one file per page in section 5
│   ├── scenes/               # home scenes S0–S8
│   ├── components/           # Picture, BottomBar, StoreSheet, ThreadProgress, Heart, AskButton…
│   ├── motion/               # tokens, GSAP and Lenis setup, device tiers, reduced motion
│   ├── lib/                  # open-now (IST), distance, link builders, shortlist storage, SEO and JSON-LD
│   └── styles/app.css        # Tailwind v4 @theme tokens
├── content/                  # site.ts, stores.ts, collections.ts, festivals.ts, quiz.ts, suppliers.ts,
│                             # catalogue.csv, images.json, catalogues/, photos/
├── scripts/                  # images, import-catalogue, og-images, sitemap
├── public/                   # manifest, icons, robots.txt
├── docs/                     # STORYBOARD.md, DECISIONS.md, PHOTO_SHOT_LIST.md
├── tests/                    # Playwright smoke and screenshot tests
├── react-router.config.ts
├── vite.config.ts
├── netlify.toml
└── README.md
```

## 1. The business and the goal

- **Who:** one of the region's largest saree retailers, with showrooms in Raichur (Karnataka) and in Adoni, Kurnool, Nandyal and Anantapur (Andhra Pradesh).
  - Stock: silk and pattu sarees, bridal sarees, fancy and designer sarees, cotton sarees.
  - Also, depending on the store: lehengas, dress materials, readymades and kids' wear.
- **The problem today:** online, the five stores look unrelated.
  - They trade under slightly different signage names.
  - None has a website.
  - Their Google listings are thin.
  - This site must make them read as one family, and its single job is to get people into a showroom.
- **Success:** on every screen it should be effortless to:
  - find the nearest store
  - tap Directions, Call or WhatsApp
  - feel "I have to see this collection in person"
- **Not e-commerce:** no cart, prices or checkout. Where a shop would say "Buy", we say "Ask about this saree on WhatsApp".
- **Audience:**
  - Women aged 18 to 60, and families shopping for weddings and festivals, in these towns and the villages around them.
  - They speak Telugu, Kannada, Hindi/Urdu and English.
  - In India about 88% of mobile browsing is on Chrome, almost all of it on Android and often on mid- or low-end phones. A minority use iPhone Safari, Opera or UC Browser.

## 2. Experience principles

1. **Cinematic but instant.** Motion is the hook, never the gate. Real content is in the HTML from the first byte, and animation layers on top.
2. **Thumb-first.** Design for one-handed use: a bottom action bar, large tap targets and gestures that feel native.
3. **Fabric is the hero.** Every effect should evoke silk, zari, thread, loom and drape, never generic tech.
4. **Addictive means rewarding, not manipulative.**
   - Do use: discovery, beautiful reveals, playful tools and things worth sharing with family.
   - Never use: fake timers, fake scarcity, fake reviews, autoplaying sound, pop-ups or interstitials.
5. **Graceful degradation.** Three device tiers (section 8). Users who ask for reduced motion get a calm, complete site.

## 3. Tech stack (current as of December 2026; use the latest stable versions)

**Framework and build**
- **React 19.3+ with TypeScript** (strict mode).
- **Vite 8** (Rolldown-based).
- **React Router v8 in framework mode**, with `ssr: false` and `prerender` covering every route, including all dynamic store and collection paths.
  - This gives static HTML per page for SEO, hydrated on the client.
  - It needs Node 22.22+.
- **Route transitions:** use React 19.3's stable `<ViewTransition>` wrapped around `<Outlet>` in the root layout. Do not use React Router's `viewTransition` props or `useViewTransitionState`; they are deprecated as of 8.5.

**Styling**
- **Tailwind CSS v4.3** via `@tailwindcss/vite`. Put design tokens in CSS with `@theme`; there is no `tailwind.config.js`.
- Use shadcn/ui only where an accessible primitive is genuinely needed (Drawer/Sheet, Dialog).

**Animation**
- **GSAP 3.13+** with `@gsap/react` (`useGSAP`) for scroll choreography: ScrollTrigger, SplitText, DrawSVG, MorphSVG, Flip and Observer.
  - The entire GSAP toolset, plugins included, is now free for commercial use.
  - Register only the plugins you use.
- **Lenis 1.3.x** for smooth wheel scrolling on desktop only.
  - On touch devices keep native scrolling; do not enable `syncTouch`. Native momentum feels right on phones and saves battery.
  - Drive Lenis from the GSAP ticker and call `ScrollTrigger.update` on scroll.
- **Motion** (`motion/react`, v14) with `LazyMotion` + `domAnimation`, for gestures, springs, layout and shared-element animation, and `AnimatePresence`.
- **CSS scroll-driven animations** (`animation-timeline: view()` / `scroll()`) for simple reveals and parallax.
  - They run off the main thread and are now Baseline: Chrome 115+, Safari 26+, Firefox 159+.
  - Guard them with `@supports` and fall back to a static state.
- **WebGL2**, used only for the hero silk shader: raw WebGL2 or a tiny helper, lazy-loaded on tier A devices. No three.js unless you justify it in `docs/DECISIONS.md`.

**Fonts** (self-hosted via Fontsource, subset, `font-display: swap`)
- A variable, high-contrast display serif for English headlines (suggest Fraunces).
- Anek Latin for UI text.
- Anek Telugu and Anek Kannada (plus Anek Devanagari if needed) for script supergraphics and local greetings. These are variable, OFL-licensed and designed as one family.

**Images**
- A `sharp` build script that outputs AVIF + WebP (+ JPEG fallback) at 480, 768, 1080 and 1440 widths, plus a tiny blur placeholder.
- Render through a single `<Picture>` component that always sets `width`/`height`, so there is no layout shift.

**Do not add**
- jQuery or Bootstrap.
- Carousel or slider libraries (GSAP and Motion cover this).
- Lottie or Rive runtimes. Build loaders in SVG + CSS.
- Google Maps JavaScript API. Link out with Maps URLs instead.
- Cookie-setting analytics.

## 4. Brand, art direction and motion system

**Brand**
- Umbrella name: `site.brandName` in `content/site.ts` (default "Shobha Sarees").
- Each store keeps its own signage name, e.g. "Shobha Kanchi Sarees" or "K. Shobha Sarees".

**Mood:** temple-town opulence meets modern editorial. Deep, saturated silk colours on near-black and ivory, with gold zari as the light source.

**Palette tokens** (tune them, but keep WCAG AA for all text):

| Token | Hex | Colour |
|---|---|---|
| `--kumkum` | #B3122E | kumkum red |
| `--manjal` | #E8A317 | turmeric |
| `--mayil` | #0F5E7A | peacock blue |
| `--kili` | #3E8E41 | parrot green |
| `--maroon` | #5A0F1E | maroon |
| `--zari` | #C9A44C | zari gold |
| `--ivory` | #F7F1E3 | ivory |
| `--ink` | #120B08 | near-black |

Never set body text on busy imagery.

**Typography**
- Huge editorial serif headlines (`clamp()` sizes, tight leading) and calm UI text.
- Telugu and Kannada words appear as decorative supergraphics: పట్టు (pattu, silk), ರೇಷ್ಮೆ (reshme, silk), శోభ / ಶೋಭಾ (Shobha), and the greetings స్వాగతం / ಸ್ವಾಗತ (welcome).
- Mark every non-English string for review by a native speaker.

**Supergraphics** (all original, generated as SVG; no copied artwork)
- Temple-border (gopuram / rettai pettu) bands as section dividers.
- Mango/paisley motifs.
- Kanchi checks as pattern fills.
- Kolam dot-grid drawings that draw themselves.
- Oversized outline numerals ("05" stores).
- One continuous gold **zari thread** that runs down the whole page and ties the scenes together.

**Texture and icons**
- Subtle animated grain and a moving silk-sheen gradient in CSS. No heavy background videos.
- Thin-stroke custom icons: thread spool, shuttle, pin, phone. For the chat button, use the official WhatsApp glyph as their brand guidelines allow.

**Motion tokens** (define once and reuse everywhere)
- Easing:
  - `silk` = `cubic-bezier(0.22, 1, 0.36, 1)` for reveals
  - `drape` = `cubic-bezier(0.65, 0, 0.35, 1)` for scene changes
  - Motion springs: taps `{ stiffness: 260, damping: 26 }`; sheets `{ stiffness: 140, damping: 22 }`
- Durations: micro 120–180 ms; UI 220–320 ms; reveals 500–800 ms. Scenes are scroll-linked.
- Stagger 40–70 ms, with at most 8 elements animating at once.
- Scroll:
  - Scrub 0.6–1.
  - Pin only one section at a time on mobile.
  - The home page's total pinned length must not exceed about 3 screen heights.
  - Never trap the user: a fast flick must always get them past a scene.
- Choreography: one hero motion per viewport. Secondary motion stays at or below about 30% of its amplitude.

## 5. Site map

| Route | Page |
|---|---|
| `/` | Home |
| `/stores` | All stores |
| `/stores/:town` | One store (raichur, adoni, kurnool, nandyal, anantapur) |
| `/collections` | All collections |
| `/collections/:slug` | One collection |
| `/bridal` | Bridal |
| `/visit` | Plan your visit / nearest store |
| `/shortlist` | Saved sarees |
| `/about` | Our story |
| `/offline` | Offline fallback |
| 404 | Not found |

## 6. Home page, scene by scene (the signature experience)

### S0 Splash: "the thread"

- Inline the splash in the root HTML (HTML + CSS only, at most about 3 KB) so it paints before any JavaScript.
- Sequence: a single zari-gold thread draws across the screen (SVG `stroke-dashoffset`), loops into the Shobha monogram, then the screen parts like a pallu pulled aside to reveal the hero.
- Timing:
  - First visit in a session: 1.6 s or less in total, and a tap anywhere skips it.
  - Reload or return within the session: a 300–500 ms monogram pulse only.
  - `prefers-reduced-motion`: no splash at all.
- The splash is `position: fixed` over content that is already rendered, so it causes no layout shift.
- Never delay or hide the hero image behind a JavaScript-triggered fade; that wrecks LCP.
  - The hero image is in the HTML, eager, with `fetchpriority="high"`.
  - Any entrance effect on it uses CSS `@keyframes` that start on first render.
- Navigation loading: while a route loads, show the zari thread as a slim progress line at the top (React Router navigation state).
- Installed-app pull-to-refresh: in standalone display mode only, a custom pull-to-refresh where a thread spool winds as you pull and spins while refreshing. Leave the browser's native pull-to-refresh alone in normal tabs.

### S1 Hero: "the unfurling pallu"

- A full-bleed portrait (9:16) saree image.
  - Tier A: a WebGL2 silk shader with a gentle ripple and a specular sheen that follows the finger and scroll.
  - Tiers B and C: a CSS Ken Burns drift plus a moving sheen gradient.
- A kinetic SplitText headline, e.g. "Five towns. One family of silk.", with a cycling script word: పట్టు → ರೇಷ್ಮೆ → Silk.
- CTAs:
  - Primary: "Find your nearest Shobha", which opens the store picker.
  - Secondary: "See the collection".

### S2 "The thread that connects us": the stores

- An original, stylised SVG illustration of the region with the five towns. Use no map tiles.
- On scroll, a gold thread draws Raichur → Adoni → Kurnool → Nandyal → Anantapur (DrawSVG + ScrollTrigger scrub, pinned for about 150vh on mobile).
- Each pin blooms as the thread reaches it. Tapping a pin opens that store's bottom sheet:
  - signage name and photo
  - live "Open now · closes 9 PM" (computed in IST from the store's hours)
  - Directions, Call and WhatsApp buttons
  - "View store"
- A "Nearest to me" button:
  - requests geolocation only when tapped
  - computes the haversine distance on the device
  - never sends the location anywhere

### S3 "The loom": collections

- A pinned horizontal track of weave cards that moves like a shuttle (collection list in section 11).
- Cards tilt slightly with scroll velocity, and colour swatches drift off each card.
- Tapping a card triggers a shared-element expansion (Motion `layoutId` or `<ViewTransition>`) into the collection page.

### S4 Drape reels

- A full-screen vertical snap feed (CSS scroll-snap) of 6–10 short, muted, vertical drape videos.
  - Each shows its poster first.
  - Videos play inline only when at least 60% is visible and pause otherwise.
  - Only metadata loads until a video is near.
- Overlay on each video:
  - weave name
  - store-availability chips
  - a heart (adds the saree to the shortlist)
  - "Ask on WhatsApp", with a prefilled message naming the saree

### S5 Bridal: "the wedding trunk"

- A layered parallax collage of bridal saree drapes and fabric close-ups.
- Optional gold-foil shimmer on device tilt, enabled only after the user taps "Turn on shimmer" (iOS requires a permission prompt). Otherwise use a slow CSS sheen.

### S6 "Find your saree" plus the shortlist

- **The quiz:** three swipeable questions.
  - occasion: wedding, festival, office or daily
  - colour family: tap swatches
  - budget band: the bands in section 0
- **The result:** three weave suggestions, the nearest store, and "Share with family on WhatsApp". This runs entirely client-side, with its logic in `content/quiz.ts`.
- **The shortlist** (hearts anywhere on the site):
  - Saved in `localStorage`, wrapped in try/catch.
  - Shown at `/shortlist`, with "Share my shortlist on WhatsApp" for family decisions.
  - A big-image "Show at the counter" view, so staff can see what the customer liked.

### S7 Festival edit (config-driven)

- `content/festivals.ts` switches by date between Sankranti, Ugadi, Varalakshmi Vratham, Dasara, Deepavali and wedding season.
- Each festival sets the accent colour, hero line and featured collection. There is a default theme for the rest of the year.

### S8 Visit CTA and footer

- A "Come feel the silk." headline with a big button per town.
- The footer lists all five stores with address, hours, phone and a Maps link.
- A "Brands we carry" ribbon.
- Show social icons only if real handles are configured.

### Persistent UI

- A bottom action bar on mobile: Nearest · Call · WhatsApp · Directions.
  - It appears after the hero, hides on scroll down and returns on scroll up.
- The zari-thread scroll-progress line along the top.
- Tactile feedback:
  - a spring press-scale on every tappable element
  - a gold ripple on tap
  - `navigator.vibrate(8)` on key taps where supported (Android Chrome), silently skipped elsewhere
- Something to discover:
  - the next card always peeks at the screen edge
  - when the thread finishes at the bottom of the page, it ties a small knot with "You've met all five stores"

## 7. Other pages

### /stores/:town

- Hero photo and signage name.
- Address and a full hours table with the open-now state.
- Directions, Call and WhatsApp buttons.
- "In this store": the collections it carries.
- A local greeting in Kannada or Telugu.
- A link to the store's Google Maps listing for photos and reviews.
- ClothingStore JSON-LD.

### /collections/:slug

- A weave story: origin, fabric, zari and border style, how to recognise it, and care tips.
  - Write general, accurate craft information only.
  - Make no claims about this business that the content files don't state.
- A gallery of catalogue items for that weave, filterable by colour. Each item has "Available at" store chips (or "Available on order"), a heart, and a WhatsApp enquiry that names the item.

### /visit

- The nearest-store finder.
- A landmark and parking tip per store. For example, Nandyal's street is narrow, so recommend two-wheelers or walking from the main road.
- Festival-hours notes from the content files.

### /about

- Placeholder copy only, clearly marked `TODO`. The owner will supply the family story, years and photos.
- Never invent founders, dates, awards or milestones.

## 8. Performance and device tiers (non-negotiable)

**Targets** (75th percentile, mobile)
- LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1.
- Lighthouse mobile on every route: Performance ≥ 90; Accessibility, SEO and Best Practices ≥ 95.

**Budgets**
- Initial-route JS ≤ 180 KB gzipped.
- Hero image ≤ 120 KB (AVIF, 1080 w).
- Initial fonts ≤ 120 KB, subset.
- Every heavy module (WebGL, reels, quiz, bridal collage) is lazy-loaded.

**Device tiers:** decide once at startup and set `<html data-tier="a|b|c">`.

| Tier | Who | What they get |
|---|---|---|
| A | ≥ 6 logical cores, `deviceMemory` ≥ 6 where available, no Save-Data, no reduced-motion preference | WebGL shader and full scroll choreography |
| B | Mid-range devices | Everything except WebGL; at most one pinned scene active |
| C | Low-end devices, Save-Data or `prefers-reduced-motion` | No pinning or scrub; videos are tap-to-play; simple fades; identical content |

**Rules**
- Animate only `transform` and `opacity`, and use `filter` sparingly.
- Pause off-screen videos and ScrollTriggers.
- Use `content-visibility: auto` on below-the-fold sections.
- Keep third-party scripts out of the critical path.
- Preconnect only to what the page actually uses.

**Testing**
- Chrome DevTools at 4× CPU slowdown and Slow 4G.
- A real mid-range Android phone.
- iPhone Safari.
- A quick smoke test in Opera and UC Browser.

## 9. Accessibility

- WCAG 2.2 AA throughout.
- Semantic landmarks.
- Meaningful alt text for every image, sourced from the content files.
- Tap targets of at least 44×44 px.
- Visible focus states.
- Labels on video controls.
- Reduced motion respected everywhere: `gsap.matchMedia()`, Motion's `useReducedMotion`, and CSS media queries.
- The splash and the reels can always be skipped.
- Check gold-on-dark contrast explicitly.

## 10. SEO, local search and sharing

**Meta tags:** per-route title, description, canonical, Open Graph and Twitter tags via React Router `meta` exports. Generate a 1200×630 OG image per store and per collection at build time.

**JSON-LD**
- Organization on the home page.
- On each store page, `ClothingStore` (a LocalBusiness subtype), with:
  - `name`, `image`, `address` (PostalAddress), `geo`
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
- Share: the Web Share API, falling back to copy-link.

## 11. Content and data (editable without touching components)

**Files**

| File | Contents |
|---|---|
| `content/site.ts` | brandName, domain (`TODO`), default language, social handles (empty) |
| `content/stores.ts` | the five stores |
| `content/collections.ts` | weaves and categories |
| `content/festivals.ts` | festival themes |
| `content/quiz.ts` | quiz logic |
| `content/suppliers.ts` | the brands and dealers we retail: name, logo (optional), credit line and catalogue pages |
| `content/catalogue.csv` | one row per catalogue item, written by the import script and edited by the owner: weave, colours, stores that stock it, in stock or on order, featured |
| `content/images.json` | image manifest: slot id, file, alt text, credit, aspect ratio |

### Stores

Hours and coordinates come from the stores' current Google listings.

| id | Town | Signage name | Address | Phone | Hours | Lat, Lng | Google place ID | Greeting |
|---|---|---|---|---|---|---|---|---|
| raichur | Raichur, Karnataka | Shobha Kanchi Sarees | MPL No. 12-10-97, Santoshi Hub, Siya Talab Road, Gandhi Chowk, Raichur 584101 | TODO | TODO | 16.2081958, 77.352582 | ChIJnTCGeQnXyTsRY7tlDVebevc | Kannada |
| adoni | Adoni, Andhra Pradesh | Shobha Kanchi Sarees | D.No. 18-651 & 652, Municipal Main Road, near New Mummy Daddy readymade showroom, Havanapet, Shakthi Gudi, Adoni 518301 | TODO | Mon–Sat 9:30–21:30; Sun 9:30–19:00 | 15.6221603, 77.272963 | ChIJu6qK7IZNtjsR7Znd8dQuAp4 | Telugu (Kannada secondary) |
| kurnool | Kurnool, Andhra Pradesh | Shobha Sarees | Abdullah Khan Estate Lane, Gandhi Nagar, Kurnool 518001 | TODO | Daily 9:30–21:00 | 15.8296514, 78.039719 | ChIJD08BYV7ntTsR3GoH9YiX1Bk | Telugu |
| nandyal | Nandyal, Andhra Pradesh | Shobha Sarees | 3/202, Byrmal Street, Telugu Peta, Nandyal 518501 | +91 94402 51581 | Daily 9:15–21:15 | 15.4888737, 78.4862845 | ChIJFyci-FCttTsRl51qI9nnLBc | Telugu |
| anantapur | Anantapur, Andhra Pradesh | K. Shobha Sarees | D.No. 14/1, Shop Nos. 21–24, Ground Floor, Raghuveera Towers, Subhash Road, Kamalanagar, Anantapur 515001 | +91 85542 76374 | Daily 9:00–21:00 | 14.679418, 77.5998952 | ChIJ1dtedJVLsTsRNmZexi_DIvg | Telugu |

- WhatsApp numbers: TODO for all five (see the fallback in section 0).
- When a phone, WhatsApp number or hours entry is TODO, hide it. Never show a broken link.

### Collections

A starter list; edit it in `content/collections.ts`.

- Kanchipuram pattu (Tamil Nadu)
- Dharmavaram silk (Andhra Pradesh, near Anantapur)
- Gadwal (Telangana)
- Banarasi (Varanasi)
- Pochampally ikat (Telangana)
- Uppada (Andhra Pradesh)
- Mangalagiri (Andhra Pradesh)
- Venkatagiri (Andhra Pradesh)
- Ilkal (Karnataka)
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

### Images: dealer catalogues, our own photos, placeholders

The stores retail what their dealers and distributors supply, so the dealers' catalogue images are the main product imagery. Our own photos show the stores, the people and the atmosphere.

**Dealer catalogues**

These are the main product images: our brands publish their catalogues so customers can see and buy their sarees. They feed the product galleries on `/collections`, the loom, the reels' still frames and the quiz results.

- Sources:
  1. Catalogue files from dealers (images or PDFs, such as the catalogues dealers send on WhatsApp), placed in `content/catalogues/<supplier-id>/`.
  2. The online catalogue pages listed for each supplier in `content/suppliers.ts`, plus any image or page URLs in `content/catalogues/<supplier-id>/sources.txt`.
- Build `npm run import:catalogue`, which:
  - extracts page images from PDF catalogues
  - downloads images from the listed catalogue pages and URLs, one request at a time with a short delay and honouring robots.txt, and keeps each source URL
  - drops duplicates (perceptual hash) and runs every image through the sharp pipeline
  - reads dominant colours for the colour filters and swatches
  - guesses each item's name and weave from file names, page titles and alt text
  - writes rows to `content/catalogue.csv` (name, weave, colours, stores, in store or on order, featured), never overwriting rows that have been edited by hand
- Show catalogue images with the brand's own marks intact, which promotes the brands we carry. Caption each one "{Brand} collection · colours may vary, see it in store".
- Every catalogue item defaults to "Available to order at any Shobha store". Items marked as in store in the CSV show store chips instead.
- A "Brands we carry" ribbon (in the footer and on `/collections`) shows each supplier's logo, or its name when there's no logo.

**Our own photos**

These show the stores, the people and the mood.

- Write `docs/PHOTO_SHOT_LIST.md`, listing every non-catalogue image slot with:
  - aspect ratio and minimum resolution
  - what to shoot: shopfronts at golden hour, interiors, macro shots of zari and borders, sarees draped on mannequins, staff unfolding a saree, bridal set-ups, and 6–10 s vertical drape videos
  - file naming, so the owner can drop files into `content/photos/<slot>.jpg` and rebuild

**Placeholders**

These fill any slot until real images arrive.

- Generate an original placeholder for every empty slot: SVG/CSS "silk swatches" in each weave's typical colours, with a woven texture and a zari border. In development mode, label each one subtly with its slot id.
- Product images come from the brands in `suppliers.ts` and our own photos, never from other retailers' websites.

### Suppliers (seed list)

Well-known brands and wholesalers whose catalogues the stores use. Seed `content/suppliers.ts` with them and run the catalogue import against their catalogue pages. The list can be edited at any time.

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

- No invented testimonials, ratings, founding years, awards, "Silk Mark" or "handloom" claims, discounts or stock counts.
- Use protected weave names (many are GI-registered, e.g. Kanchipuram silk, Mysore Silk, Dharmavaram, Pochampally ikat, Banarasi) only for genuine pieces. Describe powerloom or blended lookalikes by their fabric instead (e.g. "soft silk with a temple border").
- Use clearly marked `TODO` placeholders instead.
- For reviews, link to each store's Google Maps listing.

## 12. Milestones and acceptance checks

### M1 Foundation

Build:
- the React Router v8 framework scaffold with prerendering
- Tailwind v4 tokens and fonts
- the content files, the `<Picture>` image pipeline and `npm run import:catalogue`
- the layout shell, all routes and the bottom action bar

Check:
- every route prerenders to real HTML
- the blank shell scores Lighthouse mobile ≥ 95
- re-running the catalogue import never overwrites rows that have been edited by hand

### M2 Splash and hero

Build:
- the inline splash, including the first-visit, return and reduced-motion variants
- the hero with tiered effects
- the SplitText headline and the navigation progress line

Check:
- the LCP element is the hero image or headline, and LCP ≤ 2.5 s on 4× CPU + Slow 4G
- the splash is skippable and causes zero CLS

### M3 Stores

Build:
- the thread-map scene and store sheets
- the store pages and open-now logic (IST)
- "Nearest to me"
- JSON-LD and the Maps, WhatsApp and tel links

Check:
- every link works for all five stores
- buttons with missing data stay hidden
- Google's Rich Results Test passes on each store page

### M4 Collections

Build:
- the loom scene
- the collection pages and shared-element transitions

Check:
- no long tasks over 50 ms during scroll on tier B
- the tier C layout is static and complete

### M5 Reels, bridal, quiz, shortlist and festival theming

Check:
- videos never autoplay on tier C
- the quiz and shortlist work offline
- WhatsApp share messages are correctly encoded

### M6 PWA and polish

Build:
- the manifest: name, short_name, theme and background colours, and icons including a maskable icon. Android builds its launch splash from this.
- for iOS: `apple-touch-icon` plus `apple-touch-startup-image` for common iPhone sizes. Without them iOS shows a white screen at launch. Since iOS 26, sites added to the Home Screen open as web apps by default.
- a service worker for the offline shell, with the `/offline` page and cached recently viewed images
- the custom pull-to-refresh, in standalone mode only

Check:
- the site is installable
- the offline page works

### M7 QA and handover

Build:
- the accessibility audit
- a cross-browser pass
- performance budgets enforced in CI
- Playwright smoke tests: every route renders, CTA `href`s are correct, no console errors
- a `README.md` covering how to edit content, add photos and videos, change festival themes, and deploy `build/client` to a static host (Netlify, Cloudflare Pages or Vercel) with the SPA fallback React Router's docs describe

Check:
- the tests and the CI budgets pass

## 13. Definition of done

- On a mid-range Android phone, a first-time visitor:
  1. sees the thread splash
  2. lands on a living silk hero
  3. watches the gold thread link all five towns
  4. browses the loom and reels
  5. saves two sarees
  6. shares the shortlist on WhatsApp
  7. taps Directions to the nearest store

  All of this happens without a stutter, inside the performance budgets.
- With reduced motion turned on, the same journey works calmly with nothing missing.
- Every fact on the site comes from the content files, and every unknown fact is a visible `TODO` in development, never a guess.
