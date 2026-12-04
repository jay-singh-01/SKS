# Photo and video shot list

Drop files into `content/photos/<slot>.jpg` (or `.png`/`.webp`) and `content/videos/<slot>.mp4`, then run `npm run build`. A photo whose name matches an existing slot replaces the stock image automatically. To add alt text, put `{ "<slot>": "description" }` in `content/photos/alt.json`.

**Phone tips:** shoot in daylight (morning or late afternoon), portrait orientation, with the phone held steady against something. Use a plain backdrop behind sarees. Turn off beauty filters and don't zoom in; walk closer instead.

| Slot | Aspect, minimum size | What to shoot |
|---|---|---|
| `hero` | 9:16, 1440×2560 | **The signature shot:** a staff member unfolding a silk saree across the counter, zari catching the light. Replaces the current stock hero. |
| `store-raichur` … `store-anantapur` | 16:9, 2000×1125 | Each shopfront at golden hour with the signage readable. Replaces the signage card on store pages and sheets. |
| `interior-<town>` | 4:3, 2000×1500 | Inside each store: shelves of folded silk, the counter, lighting. |
| `zari-macro-1..6` | 1:1, 1600×1600 | Macro shots of borders and pallus: temple borders, mango motifs, checks. |
| `drape-1..8` | 3:4, 1200×1600 | Sarees draped on mannequins, plain background. |
| `bride-1..4` | 3:4, 1200×1600 | Bridal set-ups (with consent). Replace `bride-red-1`, `bride-green`, `bride-red-2`, `bride-veil` to use them in the wedding trunk. |
| `about-family` | 4:5, 1600×2000 | The family, or the founder's hands on silk. |
| `gold-threads`, `loom-weaver`, `yarn-shelf`, `teal-fabric` | as current | Optional replacements for the "Our story" images. |
| Videos: `drape-1..10.mp4` | 9:16, 720×1280, 6–10 s, no sound needed | One saree per clip, slowly unfolding or swirling. For reels and stories. |
| Video: `hero-unfold.mp4` | 9:16, 1080×1920, 10 s | A saree being unfolded on the counter, for a future hero version. |

**Stories ("New at the store"):** add photos as `content/photos/<name>.jpg`, then add an entry to `content/stories.ts` with the store, date, image name and a caption. Stories older than 30 days drop off by themselves.
