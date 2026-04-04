# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

# Sympto — Community Illness Heatmap

Anonymous crowdsourced illness reporting map for Montreal. Users report symptoms in 4 taps (no account needed). Reports appear on a live heatmap showing what's going around in their neighborhood.

## Tech Stack

- Frontend: Next.js + Tailwind + MapLibre GL
- Database: Supabase (Postgres + PostGIS + Realtime)
- Hosting: Vercel
- Map tiles: Stadia Maps (free tier)

Supabase MCP is connected and scoped to this project.
Use MCP tools for all database operations — table creation, SQL execution, PostGIS setup, seeding, and schema inspection.
Never ask the human to run SQL manually in the dashboard.

## Dev Commands

```bash
npm run dev        # start Next.js dev server
npm run build      # production build
npm run lint       # ESLint
npm run type-check # tsc --noEmit (if configured)
```

Environment: copy `.env.example` to `.env.local` and fill in `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `STADIA_MAPS_API_KEY`.

## Architecture

**Report flow:** Mobile user submits 4-tap form → `POST /api/report` → location fuzzed ±200m server-side → inserted into Supabase `reports` table (PostGIS point) → Supabase Realtime pushes update → all connected clients re-render heatmap layer.

**Map rendering:** MapLibre GL fetches `/api/heatmap` (GeoJSON endpoint) on load and on Realtime events. The heatmap layer weights points by recency. No server-side tile rendering — client-side only.

**No auth, no sessions.** Every request is anonymous. The API routes must never log IPs or any PII.

**PostGIS dependency:** Radius queries and location fuzzing live in `lib/queries.ts`. All geo logic goes there — do not inline raw SQL elsewhere.

## Key Constraints

- Zero PII — no accounts, no device IDs, no exact addresses
- Location stored as PostGIS point with ±200m fuzzing applied in `app/api/report`
- No care recommendations — display data only, never suggest treatments
- Scoped to Montreal for the demo
- Must work on mobile

## What We Are NOT Building

- Clinic wait time crowdsourcing
- User accounts or authentication
- Any AI/LLM features in the product

## File Ownership

- **Seb:** `supabase/`, `lib/`, `app/api/`, `types/`
- **Cedric:** `app/` (UI pages/layout), `components/`, `public/`
- **Shared (coordinate first):** `package.json`, `.env.example`, `README.md`, `tailwind.config.ts`, `next.config.ts`

## Rules

Before any Git operation, read and follow .claude/rules/git-workflow.md exactly.
This applies to all agents including GSD sub-agents during discuss, plan, execute, and verify phases.

## Git Automation

Claude Code handles 100% of Git. Humans never run git commands manually.

### Every feature:

1. `git checkout main && git pull origin main`
2. `git checkout -b feature/<name>`
3. Build → stage specific files → commit each logical change
4. After /gsd:verify-work passes:
   `git checkout main && git pull && git merge feature/<name> && git push origin main && git branch -d feature/<name>`

### Commit format: `<type>: <short description>`

### Never: `git add .` / push to main directly / touch other dev's files

### Shared files: coordinate out loud before touching
