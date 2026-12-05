# Decisions

Every choice made while building, with the reason. Defaults from `Brief.md` section 0 apply unless noted.

## Data and content

| Decision | Why |
|---|---|
| Adoni phone **+91 93460 07011** | Taken from a second Google Maps listing named "SHOBHA kanchi sarees" at the same Havanapet spot (place ID `ChIJ7aWmr8FNtjsR8GrACB8U5pg`, about 20 m from the main listing). **Owner: please confirm.** |
| Nandyal WhatsApp = its listed mobile (+91 94402 51581) | Directory listings say the store is "available on WhatsApp". **Owner: please confirm.** |
| Anantapur WhatsApp left empty | Its listed number (08554 276374) is a landline. |
| Raichur and Kurnool phone, Raichur hours: empty (hidden) | Not published anywhere I could read (Google Maps, magicpin, GST lookups; Justdial, TextileInfomedia and IndiaMART block automated reads). |
| magicpin's +91 87965 76868 never used | It's magicpin's own enquiry line, not a store number (`Brief2.md`). A unit test guards this. |
| "Carries" per store comes only from listings and reviews in `Brief2.md` | Raichur lists only dress materials and readymades until the owner adds its sarees. |
| `content/suppliers.json` (not `.ts`) | The import script (plain Node) and the app both read it; `suppliers.ts` re-exports it with types. |
| Festival dates for 2027 marked `confirmed: false` | Lunar dates must be checked against the panchangam; countdowns only show for confirmed dates. |

## Images

| Decision | Why |
|---|---|
| Catalogue imported for real from **KSIC, Laxmipati, Vandana, APCO** (45 items) | These pages allowed it (robots.txt). TextileInfomedia, IndiaMART and Vipul returned 403 or no product markup; they're logged in `content/catalogues/import-log.txt`. All suppliers stay `permission: "pending"`, and `site.showSupplierImages` turns them all off at once. |
| Non-saree catalogue items excluded (shirts, kurtas, ties, shop photos) | `exclude` patterns per supplier in `suppliers.json`. |
| KSIC studio/mannequin shots go last in grids and never in reels or stories | They're on white backgrounds; the lifestyle shots from the other brands carry the cinematic scenes. |
| 7 free-licence saree clips from Pexels (Pexels License) as drape reels and an "In motion" story | Fetched by `npm run fetch:videos`. Captioned "Mood film · Pexels", never "filmed in our showroom", with no store or availability chips. Their WhatsApp button asks for "sarees like this" rather than quoting a reference number. One clip (Pexels 40080138) was left out because another retailer's sign is visible. Your own clips, without a `credit`, show as "Filmed in our showroom". |
| Weave-specific covers only where the photo honestly matches | Uppada, Mangalagiri, Venkatagiri, Ilkal and Chanderi keep the woven swatch art: no free photo verifiably shows those weaves, and a generic saree under their name would mislabel the fabric. Jaipuri prints now use a block-printed fabric photo. |
| 22 free-licence mood photos from Unsplash (Unsplash License) | Hero, bridal, collection covers and about. Credits are in `content/stock/credits.json`. Never presented as our products; product galleries use catalogue images only. |
| Store pictures use a signage-style card until `content/photos/store-<id>.jpg` exists | A stock photo must never pose as a real shopfront. |
| No blur placeholders; dominant colour only | Blur data URIs added about 20 KB to the initial bundle. The dominant colour plus a 300 ms fade looks just as good. |
| PDFs extracted with `pdftoppm` if installed | Keeps the import script dependency-free; otherwise PDFs are logged as needing Poppler. |

| **Splash "The Unveiling"** (~8 s on the first home visit, ~2.7 s on reloads, deep links and low-end phones) | The owner asked for a far stronger first impression. The hero woman is traced into gold line art at build time (`scripts/splash-assets.mjs`, potrace) and draws herself. The real photo then blooms open from her face, the wordmark rises in Fraunces outlines, and a zari-bordered pallu sweeps across to reveal the identical hero underneath. Still HTML and CSS only and tap-to-skip. JS hydration is deferred until the drawing finishes (`app/entry.client.tsx`) so the line work stays smooth while the page boots. |
| Page wipe only on real page changes | Suspense reveals (lazy scenes hydrating) were triggering the view transition, drawing a snapshot over the splash for about a second on first load. |
| Each store card has its own silk colour | Five identical maroon cards blurred together on `/stores`. |

## Tech and performance

| Decision | Why |
|---|---|
| **GSAP removed.** All scroll choreography uses CSS scroll-driven animations (sticky stage plus named view timelines) | The loom's ScrollTrigger caused about 1.8 s of forced reflow at 4× CPU. CSS timelines run off the main thread and are Baseline in every engine as of Firefox 159. The loom's velocity skew uses a 20-line passive scroll listener that only runs while the loom is on screen. Brief section 3 listed GSAP; this deviation is deliberate. |
| Motion loaded only by lazy modules (sheets, story viewer, Saree Swipe) | The header menu, quiz steps and colour grid use CSS transitions instead. A Rolldown chunk group keeps shared helpers out of the Motion chunk. |
| Lenis runs its own `autoRaf` loop (desktop only) | GSAP's ticker is gone. |
| Supergraphic script words shaped with HarfBuzz into **SVG files painted through a CSS mask** | Correct Telugu/Kannada conjuncts, no font download, no JS payload (inline paths were 21 KB of JS). |
| Fraunces and Anek Latin subset to the characters used (`scripts/fonts.mjs`) | Initial fonts went from 124 KB to 82 KB, inside the 120 KB budget. |
| Button shimmer, foil and grain are transform-only; grain animates on tier A only | Background-position animations repainted every frame (829 ms of paint at 4× CPU on the store page; now 134 ms). |
| **Lazy hydration** of below-the-fold home scenes (`app/lib/lazyScene.ts`) | Each scene is prerendered in full, but its code is downloaded and hydrated only when it comes within a screen of view. React keeps the prerendered HTML in place meanwhile (dehydrated Suspense boundary). |
| `app/entry.server.tsx`: always `onAllReady` with `progressiveChunkSize` = max | The site is only ever prerendered. Without this, React 19 streams large Suspense boundaries as hidden chunks revealed by inline scripts; now all content is plain HTML that works without JavaScript. |
| Each home scene wrapped in its own `<Suspense>` | React hydrates them as separate units and yields in between, which broke a 480 ms hydration task into small ones. |
| `content-visibility: auto` on below-the-fold scenes | Cut the first style and layout task from 1.1 s to about 0.45 s (4× CPU). |
| Tier C users get the Weave Lens too (instead of a tap-to-zoom dialog) | It's a cheap, non-animated overlay that works the same on low-end phones. |
| The thread map uses an original stylised projection, not map tiles | Brief section 6, S3. Rivers and borders are approximate by design. |
| Drape videos: pipeline ready (`scripts/videos.mjs` with ffmpeg-static), reels and stories play them | Clips in `content/videos/` become 720×1280 H.264 (about 1.2 Mbps, muted, fast-start) with AVIF posters. They play only when at least 60% visible; tier C taps to play. Until clips exist, the reels show catalogue stills. ffmpeg-static's install script is approved in `package.json` (`allowScripts`) so CI and Netlify can download the binary. |

## Words marked for native-speaker review

All decorative words in `scripts/supergraphics.mjs`, `content/stores.ts` (greetings), `content/collections.ts` (`script` fields) and `content/festivals.ts` (`script` fields):

పట్టు · ರೇಷ್ಮೆ · శోభ · ಶೋಭಾ · స్వాగతం · ಸ್ವಾಗತ · పెళ్ళి · ಮದುವೆ · ರಾಯಚೂರು · ఆదోని · కర్నూలు · నంద్యాల · అనంతపురం · రంగు · కంచి పట్టు · ధర్మవరం · గద్వాల్ · పోచంపల్లి · ఉప్పాడ · మంగళగిరి · వెంకటగిరి · ಇಳಕಲ್ · ಮೈಸೂರು ರೇಷ್ಮೆ · నూలు · పెళ్ళిళ్ళ సీజన్ · సంక్రాంతి · ఉగాది · వరలక్ష్మీ వ్రతం · దసరా · దీపావళి
