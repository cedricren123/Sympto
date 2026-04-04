# Phase 1: Discussion Log

**Date:** 2026-04-04
**Phase:** Database Foundation

---

## Area 1: App Scaffolding Scope

**Q:** Does Phase 1 scaffold the full Next.js app (all deps) or just a minimal shell?
**Options:** Full scaffold (Next.js + Tailwind + Supabase JS + MapLibre GL) / Minimal (Supabase only)
**Selected:** Full scaffold — unblocks Cedric immediately, one `package.json` coordination moment

---

## Area 2: `reports` Table Column Details

**Q2a:** Is `illness_type` nullable?
**Options:** Nullable / Required
**Selected:** Nullable — supports symptom-only path (dual-path form requirement)

**Q2b:** Symptoms column type?
**Options:** `text[]` / `jsonb`
**Selected:** `text[]` — simpler, native Postgres array

**Q2c:** Recovery code hashing?
**Options:** SHA-256 (Node crypto, zero deps) / bcrypt
**Selected:** SHA-256 via Node `crypto` — no extra deps, good enough for a non-secret short code

---

## Area 3: TypeScript Types Strategy

**Q:** Handwritten `types/index.ts` or MCP-generated?
**Options:** Handwritten / MCP-generated + manual wrappers
**Selected:** MCP-generated — run `generate_typescript_types` after migration, add app-layer wrappers manually

---

## Area 4: RLS Design for Recovery

**Q:** How does `POST /api/recover` UPDATE `recovered_at` given anon has no UPDATE?
**Options:** Service role bypasses RLS / Add anon UPDATE policy scoped to recovery code
**Selected:** Service role key — recover route already runs server-side, simpler RLS

---

## Session Notes

- Day 2 of 2 at hackathon — demo today. All decisions biased toward speed.
