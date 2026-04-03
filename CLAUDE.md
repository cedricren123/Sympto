# Sympto — Community Illness Heatmap

## What This Is

Anonymous crowdsourced illness reporting map for Montreal.
Users report symptoms in 4 taps (no account needed). Reports appear
on a live heatmap showing what's going around in their neighborhood.

## Tech Stack

- Frontend: Next.js + Tailwind + MapLibre GL
- Database: Supabase (Postgres + PostGIS + Realtime)
- Hosting: Vercel
- Map tiles: Stadia Maps (free tier)

## Key Constraints

- Zero PII — no accounts, no device IDs, no exact addresses
- Location stored as PostGIS point with ±200m fuzzing
- No care recommendations — we show data, not medical advice
- Scoped to Montreal for the demo
- Must work on mobile

## What We Are NOT Building

- Clinic wait time crowdsourcing
- User accounts or authentication
- Any AI/LLM features in the product

## File Ownership

- Seb: supabase/, lib/, app/api/, types/
- Cedric: app/ (UI), components/, public/
- Shared (coordinate first): package.json, .env.example, README.md

## Repo Rules

Always follow .claude/rules/git-workflow.md before touching Git.
