# Shobha Sarees website

A mobile-first showcase for the five Shobha Sarees showrooms (Raichur, Adoni, Kurnool, Nandyal, Anantapur). Its one job: get people into a showroom. It's built with React 19.3, React Router 8 (prerendered static pages), Vite 8 and Tailwind 4, and the motion uses CSS scroll timelines, Motion and WebGL2.

## Run it

```bash
npm install
npm run dev -- --host      # open the "Network" URL on a phone on the same Wi-Fi
npm run build              # images, script supergraphics, fonts, icons/OG, prerender, sitemap
npm run preview            # serve the built site
```

On an office network behind a proxy, run the import scripts with `NODE_USE_ENV_PROXY=1 NODE_USE_SYSTEM_CA=1`.

## Edit content (no code needed)

| What | Where |
|---|---|
| Phone, WhatsApp, hours, landmarks | `content/stores.ts` (leave `""` to hide a button) |
| Weaves, their stories and colours | `content/collections.ts` |
| Festival themes and dates | `content/festivals.ts` (set `confirmed: true` to show a countdown) |
| Quiz budgets and logic | `content/quiz.ts` |
| Stories ("New at the store") | `content/stories.ts` + photos in `content/photos/` |
| Drape reels from your videos | clips in `content/videos/` (`drape-1.mp4`…) + titles in `content/reels.ts` |
| Your exchange and care promise | `content/promise.ts` |
| Brand name, social handles, supplier images on/off | `content/site.ts` |
| Every UI sentence | `content/i18n/en.ts` |

## Photos and catalogues

- **Your photos:** see `docs/PHOTO_SHOT_LIST.md`. Drop files into `content/photos/` and rebuild.
- **Dealer catalogues:** drop images or PDFs into `content/catalogues/<supplier-id>/`, or list page/image URLs in `content/catalogues/<supplier-id>/sources.txt`, then run `npm run import:catalogue`. Edit `content/catalogue.csv` to fix names, weaves or colours, mark `stores` (e.g. `nandyal;anantapur`), `availability` (`instore`/`order`) and `featured` (`yes`). Set `locked=yes` on a row and the import will never change it.
- **Free-licence mood photos and films:** `npm run fetch:stock` and `npm run fetch:videos` (lists in `scripts/fetch-stock.mjs` and `scripts/fetch-videos.mjs`; credits in `content/stock/credits.json` and `content/videos/credits.json`).
- Supplier permission: every supplier is `"permission": "pending"` in `content/suppliers.json` until the dealer says yes.

## Deploy

Netlify: connect the repo and set `SITE_URL` (e.g. `https://shobhasarees.in`). `netlify.toml` builds and publishes `build/client` with the SPA fallback (`__spa-fallback.html`). For Cloudflare Pages or Vercel, use build command `npm run build`, output directory `build/client`, and a catch-all rewrite to `/__spa-fallback.html`.

## Quality checks

```bash
npm run typecheck
node --test tests/unit/        # open-now in IST, link builders, WhatsApp fallback
npm run budgets                # JS ≤ 180 KB, hero ≤ 120 KB, fonts ≤ 120 KB, WebGL ≤ 15 KB
npx playwright test            # smoke tests on the built site
node tests/shots.mjs <url>     # screenshots for visual review
```

CI (`.github/workflows/ci.yml`) runs all of these plus Lighthouse.

## Docs

`Brief.md` (the spec) · `docs/STORYBOARD.md` · `docs/MOTION_BIBLE.md` · `docs/DECISIONS.md` · `docs/REVIEW.md` · `docs/PHOTO_SHOT_LIST.md` · `docs/GOOGLE_PROFILE_CHECKLIST.md`
