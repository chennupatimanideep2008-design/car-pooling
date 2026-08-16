# Campus Carpool — Real-Time Matching MVP

Web app for campus commuters: post trips (driver/rider), get ranked matches in seconds, confirm pickup, chat in-app. **Free maps only** (OpenStreetMap + Leaflet + Nominatim-ready).

## Quick start (demo)

```bash
cd campus-carpool-mvp
npm install
npm run dev
```

Open http://localhost:3000 → **Try demo** to log in as a seeded user with sample Berkeley-area trips for **2026-08-17**.

## What’s included

| Feature | Status |
|--------|--------|
| College-email domain check | ✅ |
| Profile (name, phone hidden until match, photo, rating) | ✅ |
| Post trip + Leaflet map picker | ✅ |
| Instant matching (haversine + time + bearing + trust) | ✅ |
| Score breakdown panel (jury) | ✅ |
| Request → accept/decline + seat accounting | ✅ |
| Suggested pickup + chat unlock | ✅ |
| My trips dashboard | ✅ |
| Trust signals (verified, rating, trip count) | ✅ |
| Seeded demo data | ✅ |
| Supabase schema + RLS | ✅ (`supabase/schema.sql`) |

## Matching (simple & fast)

1. **Prefilter**: same date, opposite role, overlapping window, coarse geohash cells (± neighbourhood).
2. **Score 0–100**: origin proximity, destination proximity, time-overlap minutes, directional similarity (bearing), rating + verified bonuses.
3. All arithmetic on prefiltered rows → near-instant; easy to test with sample routes.

Upgrade path (documented, not built): PostGIS corridor buffers / OSRM polylines without changing API shape.

## Design system

- Warm **signal-orange** accent (`#f97316`)
- Deep slate surfaces
- Condensed display headings (Space Grotesk)

## Stack (this MVP)

- React 19 + Vite + TypeScript + Tailwind
- React Router
- `react-leaflet` + OSM tiles (client-side)
- In-memory + `localStorage` store (swap for Lovable Cloud / Supabase)

## Production backend (Lovable Cloud / Supabase)

1. Create project → run `supabase/schema.sql`.
2. Auth: email/password with domain allow-list (edge function or trigger).
3. Matching: `createServerFn` that prefilters in SQL and scores in TypeScript (same pure functions in `src/lib/matching.ts`).
4. Chat: Supabase Realtime on `messages` filtered by `match_request_id`.
5. Privacy: store fuzzed origin for public trip lists; reveal precise coords only after `match_requests.status = 'accepted'`.

## Not in this build

Payments, live GPS during ride, native apps, polyline corridor matching.

## Jury tips

1. Log in with **Try demo**.
2. Open **My trips** or post a trip on **2026-08-17** morning around Berkeley campus.
3. Open **Matches** → expand a card for full score breakdown.
4. As driver, accept a request from **My trips** → chat unlocks.
