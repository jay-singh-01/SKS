# Product

<!-- impeccable:product-schema 1 -->

> Written unattended on 2026-12-17 while the owner was away. Every fact below comes from the repository (`content/`, `docs/DECISIONS.md`, earlier owner messages) and is marked **(inferred)** where the owner has not confirmed it in words.

## Platform

web

## Users

- Women in Raichur, Adoni, Kurnool, Nandyal and Anantapur (Andhra Pradesh and north Karnataka) and their families, shopping for wedding, festival, office and daily sarees. Mostly on mid-range Android phones, often on mobile data. **(inferred)**
- The job: see what the family's showroom carries, shortlist pieces with mother, sister or in-laws over WhatsApp, then visit the nearest store. **(inferred from the trunk, swipe and WhatsApp features)**

## Product Purpose

A showcase site for **Shobha Sarees**, a family saree business with five showrooms. It shows the weaves and collections, lets visitors save a "trunk" of favourites and share it, and turns interest into a WhatsApp chat, a call, or directions to a store. Success means more store visits and WhatsApp enquiries. It is not an online shop: there are no prices or checkout.

## Positioning

Five towns, one family of silk: the same family's eye across five Rayalaseema and Raichur-region showrooms, with weaves from the region itself (Dharmavaram, Gadwal, Venkatagiri, Mangalagiri, Kanchipuram and more). Telugu and Kannada sit beside English.

## Operating Context

Visitors browse on phones, often in short sessions, and share links and screenshots on WhatsApp family groups. Decisions happen in person at the store, by touching the fabric.

## Capabilities and Constraints

- React Router 8 (prerendered, `ssr:false`), React 19, Tailwind v4, Motion (lazy), CSS scroll-driven animations; no GSAP. Deployed on Vercel from GitHub `jay-singh-01/SKS`, branch `main`.
- Features that must keep working: splash "The Woven Name", the hero, stories rail, Saree Swipe (horizontal-only), trunk/shortlist with share link, find-your-saree quiz, store pages with hours, open-now, directions, call and WhatsApp, collection pages with weave stories, reels, festival edit, offline page, PWA.
- Performance budgets live in `scripts/budgets.mjs` (initial JS and fonts) and must stay green; tiered motion (`data-tier` a/b/c) and `prefers-reduced-motion` must be respected.
- No prices, stock counts or availability claims. Stock photos are never presented as the store's own products or shopfronts.

## Brand Commitments

- Name: **Shobha Sarees**. Tagline: "Five towns. One family of silk."
- Telugu and Kannada words appear as accents (marked for native-speaker review in `docs/DECISIONS.md`).
- The owner asked for a glamorous, heavily animated, Instagram-showcase level of design (2026-12-17).

## Evidence on Hand

- 45 supplier catalogue photos (KSIC, Laxmipati, Vandana, APCO; permission pending), 22 Unsplash mood photos, 7 Pexels saree films (credits in `content/stock/credits.json` and `content/reels.ts`).
- Store addresses, Google place IDs and phone numbers in `content/stores.ts`; Raichur and Kurnool phone numbers are unknown.
- No testimonials, press or real shop photos yet. Do not invent any.

## Product Principles

1. The fabric is the hero; chrome stays out of its way.
2. Every path ends at a real store: WhatsApp, call or directions within one tap.
3. Fast on a mid-range phone on mobile data, even with heavy motion.
4. Local, not generic: the region's weaves, scripts and towns are the content.

## Accessibility & Inclusion

WCAG 2.2 AA contrast and targets; full keyboard access; reduced-motion users get the content without the choreography; Telugu and Kannada text set in proper fonts.
