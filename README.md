# Sympto

Sympto is an anonymous community illness heatmap for Montreal. People can quickly report what they’re experiencing, and the app turns those reports into a live map that helps others understand what’s going around nearby.

## Why this exists

When people start feeling sick, they usually ask the same question:

**“Is it just me, or is something going around right now?”**

Sympto answers that with a simple, privacy-first experience:
- submit an anonymous illness report
- see live activity on a city map
- explore trends by illness and timeframe
- remove your report later with a recovery code

## Features

- Live illness heatmap for Montreal
- Anonymous illness reporting flow
- Recovery code system to remove reports later
- Map filters for illness, timeframe, and report type
- Stats dashboard with daily, monthly, and illness-based breakdowns
- Mobile-friendly UI
- Mock heatmap mode for local development

## Tech Stack

### Frontend
- Next.js 16
- React 19
- TypeScript
- Tailwind CSS 4

### UI / Interaction
- shadcn-style UI components
- Radix UI primitives
- Lucide icons
- Motion for animated filter interactions

### Map / Geospatial
- Leaflet
- `leaflet.heat`
- PostGIS

### Backend / Data
- Supabase
- PostgreSQL
- Supabase Realtime
- Next.js API routes

## How it works

### Reporting flow
1. A user submits an anonymous illness report.
2. The report goes through a Next.js API route.
3. The location is fuzzed server-side for privacy.
4. The report is stored in Supabase/Postgres.
5. Realtime updates refresh the map for connected users.

### Map flow
1. The frontend loads GeoJSON from `/api/heatmap`.
2. Reports are rendered as a heat layer on the map.
3. Users can filter by illness, timeframe, and report type.
4. Summary stats update based on the currently visible data.

## Privacy

Sympto is designed to be privacy-first.

- No accounts
- No exact addresses shown
- Report locations are fuzzed before storage
- No diagnosis or treatment recommendations
- Community awareness only


