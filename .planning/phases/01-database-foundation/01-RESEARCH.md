# Phase 1: Database Foundation - Research

**Researched:** 2026-04-04
**Domain:** Next.js scaffold, Supabase PostGIS schema, MCP tooling, TypeScript types, Supabase clients
**Confidence:** HIGH

---

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions

- **D-01:** Full scaffold in Phase 1 — `create-next-app` with Tailwind, plus install Supabase JS and MapLibre GL all at once. `package.json` is touched once here and not again. This unblocks Cedric (Phase 3) immediately.
- **D-02:** `illness_type` is nullable — the dual-path form allows symptom-only submissions with no illness type selected. The API layer (Phase 2) can map symptoms to a type or leave it null.
- **D-03:** `symptoms` stored as `text[]` (native Postgres array, not jsonb).
- **D-04:** Recovery code stored as SHA-256 hash using Node's built-in `crypto` module — no extra dependencies. The 6-char plaintext code is never stored.
- **D-05:** Anon role: INSERT reports, SELECT active reports. No UPDATE or DELETE for anon.
- **D-06:** Recovery (`recovered_at` update) runs via the service role key (`lib/supabase.ts`), which bypasses RLS. No anon UPDATE policy needed.
- **D-07:** Use `mcp__supabase__generate_typescript_types` after migration runs to get the base database types. Manually add application-layer wrappers on top (`ReportRequest`, `RecoverRequest`, `HeatmapFeature`) in `types/index.ts`.

### Claude's Discretion

- Column names and exact Postgres types (e.g., `uuid` vs `bigint` for PK, `timestamptz` vs `timestamp`) — use Supabase/PostGIS conventions.
- GiST index syntax and PostGIS extension setup details.
- `illness_types` seed values: Cold (5d), Flu (7d), Gastro (3d), COVID (10d), Other (5d) — as specified in roadmap.

### Deferred Ideas (OUT OF SCOPE)

(None raised during discussion)
</user_constraints>

---

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|-----------------|
| SCHM-01 | Supabase Postgres database with PostGIS extension enabled | PostGIS extension SQL documented; MCP apply_migration workflow confirmed |
| SCHM-02 | `reports` table with illness_type, symptoms[], PostGIS point, recovery_code_hash, created_at, expires_at, recovered_at | Full column spec derived from D-02/D-03/D-04 + Supabase conventions |
| SCHM-03 | `illness_types` table with name + avg_duration_days | Simple lookup table; seeded inline in migration |
| SCHM-04 | GiST index on location, btree indexes on expires_at / recovered_at | Verified GiST syntax from PostGIS docs; btree is default index type |
| SCHM-05 | Seed data: ~200 fake Montreal illness reports | Deferred to Plan 2.2 per ROADMAP.md; Phase 1 seeds only illness_types |
| INFR-01 | Next.js app runs locally with `npm run dev` | Exact scaffold command confirmed |
| INFR-02 | Environment variables: NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, STADIA_MAPS_API_KEY | Standard Supabase + Stadia env pattern |
| INFR-04 | `supabase/migrations/` contains all schema SQL as committed artifacts | Two-step workflow: write file first, then apply via MCP |
| INFR-05 | All DB operations via Supabase MCP tools — not `supabase db push`, not the dashboard | Confirmed: apply_migration + execute_sql are the MCP primitives |
</phase_requirements>

---

## Summary

Phase 1 sets up everything downstream plans depend on: the Next.js app shell, the Supabase database schema with PostGIS, RLS policies, TypeScript types, and two Supabase client singletons. The work is entirely Seb-owned files (`supabase/`, `lib/`, `types/`) plus the one-time coordination touch on `package.json`.

The critical workflow constraint is that all schema work goes through Supabase MCP tools (`mcp__supabase__apply_migration`, `mcp__supabase__execute_sql`), never `supabase db push` or the dashboard. The migration SQL must also be written to `supabase/migrations/001_initial_schema.sql` as a local file artifact for INFR-04 — these are two separate actions that must both happen. The MCP tool does not create local files as a side effect.

TypeScript types have a hard ordering dependency: the schema migration must be applied to the remote Supabase project before `mcp__supabase__generate_typescript_types` can be called, because it introspects the live database. Manual wrapper types (`ReportRequest`, `RecoverRequest`, `HeatmapFeature`) are written after the generated types are captured.

**Primary recommendation:** Execute in strict order — scaffold → write migration file → apply via MCP → generate types → write clients and wrappers. Deviating from this order will require rework.

---

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| next | 15.2.x (latest) | App framework, API routes | Decided; Vercel-native |
| @supabase/supabase-js | 2.101.1 | Database client, Realtime subscription | Official Supabase client; no SSR package needed for this project (no auth) |
| maplibre-gl | 5.22.0 | Map rendering (installed in Phase 1 to unblock Cedric) | Decided; open-source Mapbox fork |
| typescript | 5.x (bundled by create-next-app) | Type safety | create-next-app default |
| tailwindcss | 4.x (bundled by create-next-app) | Styling | Decided |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| Node.js `crypto` (built-in) | — | SHA-256 hashing for recovery codes | D-04 locked; no additional install needed |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| @supabase/supabase-js direct | @supabase/ssr | SSR package adds cookie handling needed for Auth; this project has no auth so direct client is simpler |
| SHA-256 (built-in crypto) | bcrypt | bcrypt is appropriate for passwords; recovery codes are short-lived non-secrets, SHA-256 is sufficient and zero-dep |

**Installation (after scaffold):**
```bash
npm install @supabase/supabase-js maplibre-gl
```

**Version verification (confirmed 2026-04-04):**
- `@supabase/supabase-js`: 2.101.1
- `maplibre-gl`: 5.22.0
- `next`: 16.2.2 (latest in registry — confirm with team; scaffold will install latest by default)

---

## Architecture Patterns

### Recommended Project Structure
```
sympto/
├── app/
│   ├── layout.tsx           # Root layout (Cedric)
│   ├── page.tsx             # Home page with map (Cedric)
│   └── api/
│       ├── report/route.ts  # POST /api/report (Seb, Phase 2)
│       ├── heatmap/route.ts # GET /api/heatmap (Seb, Phase 2)
│       └── recover/route.ts # POST /api/recover (Seb, Phase 2)
├── components/              # Cedric
├── lib/
│   ├── supabase.ts          # Server-side client (service role)
│   ├── supabase-client.ts   # Browser client (anon key)
│   └── queries.ts           # All PostGIS queries (Phase 2)
├── types/
│   └── index.ts             # Database types + app wrappers
├── supabase/
│   └── migrations/
│       └── 001_initial_schema.sql
├── public/
├── .env.local               # Never committed
└── .env.example             # Committed; template
```

### Pattern 1: MCP Migration Workflow (Two-Step)

**What:** Write SQL to a local file, then apply via MCP. These are separate steps.
**When to use:** Every schema change.

Step 1 — Write local file (for INFR-04, version control):
```
Write tool: supabase/migrations/001_initial_schema.sql
```

Step 2 — Apply via MCP (executes against remote Supabase):
```
mcp__supabase__apply_migration
  name: "001_initial_schema"
  sql:  <contents of the migration file>
```

**Critical:** `apply_migration` records the migration in Supabase's internal `supabase_migrations.schema_migrations` table on the remote. It does NOT write a local file. You must do both steps explicitly.

### Pattern 2: PostGIS Table with Geography Column

Source: Supabase PostGIS docs

```sql
-- Enable PostGIS
create extension if not exists postgis with schema extensions;

-- Use geography(POINT, 4326) — degrees lat/lng, WGS84
-- geography enables ST_DWithin with meters as unit (no manual conversion)
create table public.reports (
  id          uuid primary key default gen_random_uuid(),
  illness_type_id uuid references public.illness_types(id) on delete set null,
  symptoms    text[] not null default '{}',
  location    extensions.geography(POINT, 4326) not null,
  recovery_code_hash text not null,
  created_at  timestamptz not null default now(),
  expires_at  timestamptz not null,
  recovered_at timestamptz
);
```

**Why `geography` not `geometry`:** `geography` uses real-world spherical math; `ST_DWithin` accepts distance in meters directly without unit conversion. Correct choice for lat/lng coordinates.

**Why `uuid` PK:** Supabase convention; avoids sequential integer enumeration.

### Pattern 3: GiST Index on Geography Column

```sql
-- Source: Supabase PostGIS docs
create index reports_location_idx on public.reports using gist (location);
create index reports_expires_at_idx on public.reports (expires_at);
create index reports_recovered_at_idx on public.reports (recovered_at);
```

The `gist` index type is required for geography columns. Standard btree does not support spatial types.

### Pattern 4: RLS Policies for Anon

Source: Supabase RLS docs

```sql
-- Enable RLS (tables created via SQL do NOT have RLS enabled by default)
alter table public.reports enable row level security;

-- Anon can INSERT any row (no PII to constrain on)
create policy "anon can insert reports"
  on public.reports for insert
  to anon
  with check (true);

-- Anon can SELECT active reports (not expired, not recovered)
create policy "anon can read active reports"
  on public.reports for select
  to anon
  using (
    expires_at > now()
    and recovered_at is null
  );
```

**Note on RLS + Realtime:** Supabase Realtime respects RLS. Because anon has a SELECT policy that filters active reports, the realtime subscription will only push rows that pass `expires_at > now() and recovered_at is null` to connected clients. This is the desired behavior — no extra filtering needed in client code.

### Pattern 5: Enable Realtime on Table

Realtime is not enabled by default when creating tables via SQL. Must explicitly add to the publication:

```sql
-- Add to supabase_realtime publication so Supabase Realtime can broadcast changes
alter publication supabase_realtime add table public.reports;
```

This must be included in the migration SQL.

### Pattern 6: Server-Side Supabase Client (Service Role)

Source: GitHub discussion #30739, Supabase docs

```typescript
// lib/supabase.ts
import { createClient } from '@supabase/supabase-js'
import { Database } from '@/types/index'

// Server-only. NEVER import this in browser code.
// Service role bypasses RLS — used for recovery endpoint only.
export const supabaseAdmin = createClient<Database>(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  }
)
```

**Key:** Use `@supabase/supabase-js` directly (not `@supabase/ssr`). Disable all auth session handling. The env var for service role must NOT be prefixed `NEXT_PUBLIC_` — it must be server-only.

### Pattern 7: Browser-Side Supabase Client (Anon Key)

```typescript
// lib/supabase-client.ts
'use client'
import { createClient } from '@supabase/supabase-js'
import { Database } from '@/types/index'

// Browser-side singleton. Safe to expose NEXT_PUBLIC_ keys.
// Used for Realtime subscriptions in Map component.
export const supabaseBrowser = createClient<Database>(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)
```

### Pattern 8: TypeScript Type Generation Workflow

After migration is applied via MCP:

1. Call `mcp__supabase__generate_typescript_types` — returns a string containing a TypeScript `Database` interface
2. Write the output to `types/database.types.ts` (generated, not hand-edited)
3. In `types/index.ts`, import from `database.types.ts` and add manual wrappers:

```typescript
// types/index.ts
import type { Database } from './database.types'

// Re-export generated row types for convenience
export type Report = Database['public']['Tables']['reports']['Row']
export type IllnessType = Database['public']['Tables']['illness_types']['Row']
export type ReportInsert = Database['public']['Tables']['reports']['Insert']

// Manual application-layer types (not in DB schema)
export interface ReportRequest {
  illness_type_id?: string | null
  symptoms?: string[]
  lat: number
  lng: number
}

export interface RecoverRequest {
  recovery_code: string  // 6-char plaintext; hashed in the API route
}

export interface HeatmapFeature {
  type: 'Feature'
  geometry: {
    type: 'Point'
    coordinates: [number, number]  // [lng, lat]
  }
  properties: {
    weight: number     // 0–1 recency weight
    illness_type?: string | null
  }
}
```

### Anti-Patterns to Avoid

- **Inlining geo SQL outside `lib/queries.ts`:** CLAUDE.md explicitly forbids this. All PostGIS logic goes in `lib/queries.ts` only.
- **Using `NEXT_PUBLIC_` prefix for service role key:** Exposes it to the browser bundle. Fatal security issue.
- **Calling `generate_typescript_types` before migration is applied:** Tool introspects the live database. Will return empty or wrong types.
- **Skipping `alter publication supabase_realtime add table`:** Realtime subscriptions will receive no events even though the subscription appears to succeed.
- **Enabling RLS without also creating the SELECT policy:** Silently breaks `/api/heatmap` — anon gets zero rows with no error.
- **Using `geometry` instead of `geography`:** `ST_DWithin` with geometry uses degrees, not meters. ±200m fuzzing math will be wrong.

---

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| PostGIS point type + spatial index | Custom lat/lng float columns | `geography(POINT,4326)` + GiST index | Correct spherical math, `ST_DWithin` in meters, proper index type |
| SHA-256 hashing | Custom hash function | `crypto.createHash('sha256')` (Node built-in) | Deterministic, constant-time, zero deps |
| UUID generation | Auto-increment IDs | `gen_random_uuid()` Postgres built-in | Supabase convention; prevents sequential enumeration |
| RLS for anon writes | IP-based rate limiting | Postgres RLS anon policy | Correct layer; Supabase enforces at DB level, not app level |
| TypeScript DB types | Hand-written interfaces for every column | `mcp__supabase__generate_typescript_types` | Auto-synced with schema; handles nullability from Postgres constraints |

**Key insight:** PostGIS does the hard geo math correctly. Writing float-based distance queries by hand introduces bugs in spherical-to-planar projection.

---

## Common Pitfalls

### Pitfall 1: `create-next-app` Overwrites Existing Git History

**What goes wrong:** Running `create-next-app` in the project root initializes a new git repo (runs `git init`) and may conflict with the existing repo.
**Why it happens:** `create-next-app` runs `git init` by default in the output directory.
**How to avoid:** Use `--disable-git` flag. The repo already exists and follows the project's git workflow.
**Warning signs:** After scaffold, `git log` shows a single "Initial commit" and prior commits are gone.

Exact safe command:
```bash
npx create-next-app@latest . --typescript --tailwind --eslint --app --disable-git --yes
```
The `.` installs into the current directory. `--yes` uses defaults (no src-dir, default import alias).

### Pitfall 2: MCP apply_migration Does Not Write Local Files

**What goes wrong:** Developer calls `apply_migration` expecting a `.sql` file to appear in `supabase/migrations/`. The remote schema is updated, but `git status` shows no new files. INFR-04 fails.
**Why it happens:** MCP tool communicates with Supabase Management API; it has no access to the local filesystem.
**How to avoid:** Always write `supabase/migrations/001_initial_schema.sql` using the Write tool first, then call `apply_migration` with the same SQL content. Two separate steps.

### Pitfall 3: Forgetting `alter publication supabase_realtime add table`

**What goes wrong:** Realtime subscriptions in the browser client appear to connect (no errors), but INSERT events are never fired. Phase 3 realtime tests fail.
**Why it happens:** Postgres logical replication requires tables to be explicitly added to the publication. New tables are not included by default.
**How to avoid:** Include this line in the migration SQL.
**Warning signs:** Browser console shows successful subscription but no events arrive on insert.

### Pitfall 4: RLS Enabled Without SELECT Policy

**What goes wrong:** After enabling RLS on `reports`, `/api/heatmap` returns zero rows. No error — just empty GeoJSON.
**Why it happens:** RLS default-deny. Enabling RLS without a policy means no role can read anything.
**How to avoid:** Always pair `enable row level security` with both the INSERT and SELECT policies in the same migration.
**Warning signs:** `select count(*) from reports` returns 0 even after seeding.

### Pitfall 5: `generate_typescript_types` Called Before Migration Applied

**What goes wrong:** Generated `Database` interface is missing the `reports` and `illness_types` tables. TypeScript code using `Database['public']['Tables']['reports']` has compile errors.
**Why it happens:** The tool introspects the live Supabase project. If migration hasn't run yet, the tables don't exist.
**How to avoid:** Strict ordering — apply migration via MCP, verify tables exist with `mcp__supabase__list_tables`, then generate types.

### Pitfall 6: `@supabase/ssr` vs `@supabase/supabase-js` Confusion

**What goes wrong:** Developer installs `@supabase/ssr` thinking it's the standard client, adds cookie handling boilerplate, hits errors because there's no auth session to manage.
**Why it happens:** Many Next.js + Supabase tutorials are written for auth-enabled apps and recommend `@supabase/ssr`.
**How to avoid:** This project has no auth. Use `@supabase/supabase-js` directly for both server and browser clients.

### Pitfall 7: `SUPABASE_SERVICE_ROLE_KEY` Exposed in Frontend Bundle

**What goes wrong:** Service role key appears in `NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY`, gets bundled into the client JS. Anyone can extract it and bypass RLS.
**Why it happens:** Developers copy the pattern from the anon key which correctly uses `NEXT_PUBLIC_`.
**How to avoid:** Service role key env var must be named without `NEXT_PUBLIC_` prefix. Only accessible in server-side code (API routes, server components).

---

## Code Examples

Verified patterns from research:

### Full Migration SQL (001_initial_schema.sql)

```sql
-- Enable PostGIS
create extension if not exists postgis with schema extensions;

-- Lookup table for illness types and their durations
create table public.illness_types (
  id           uuid primary key default gen_random_uuid(),
  name         text not null unique,
  avg_duration_days integer not null
);

-- Main reports table
create table public.reports (
  id                 uuid primary key default gen_random_uuid(),
  illness_type_id    uuid references public.illness_types(id) on delete set null,
  symptoms           text[] not null default '{}',
  location           extensions.geography(POINT, 4326) not null,
  recovery_code_hash text not null,
  created_at         timestamptz not null default now(),
  expires_at         timestamptz not null,
  recovered_at       timestamptz
);

-- Spatial index (required for ST_DWithin queries)
create index reports_location_idx   on public.reports using gist (location);
-- Btree indexes for active-report filtering
create index reports_expires_at_idx    on public.reports (expires_at);
create index reports_recovered_at_idx  on public.reports (recovered_at);

-- Enable RLS (tables created via SQL do NOT have it by default)
alter table public.reports enable row level security;

-- Anon: INSERT only (no UPDATE, no DELETE)
create policy "anon can insert reports"
  on public.reports for insert
  to anon
  with check (true);

-- Anon: SELECT active reports only
create policy "anon can read active reports"
  on public.reports for select
  to anon
  using (
    expires_at > now()
    and recovered_at is null
  );

-- Enable Realtime (must be explicit for tables created via SQL)
alter publication supabase_realtime add table public.reports;

-- Seed illness types
insert into public.illness_types (name, avg_duration_days) values
  ('Cold',   5),
  ('Flu',    7),
  ('Gastro', 3),
  ('COVID',  10),
  ('Other',  5);
```

### SHA-256 Recovery Code Hash (Node built-in)

```typescript
// Used in POST /api/report (Phase 2)
import crypto from 'node:crypto'

function hashRecoveryCode(code: string): string {
  return crypto.createHash('sha256').update(code).digest('hex')
}

function generateRecoveryCode(): string {
  // 6-char alphanumeric, uppercase
  return Math.random().toString(36).substring(2, 8).toUpperCase()
}
```

### .env.example

```bash
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...
STADIA_MAPS_API_KEY=your_stadia_key
```

---

## Ordering Dependencies (Critical for Execution)

The following steps have hard ordering constraints:

```
1. Scaffold Next.js app (create-next-app)
   └─ required before: npm install, tsconfig exists, path aliases work

2. npm install @supabase/supabase-js maplibre-gl
   └─ required before: any import of these modules compiles

3. Write supabase/migrations/001_initial_schema.sql (local file artifact)
   └─ required for: INFR-04 (version control artifact)

4. Apply migration via mcp__supabase__apply_migration
   └─ required before: generate_typescript_types (introspects live DB)

5. Verify tables exist via mcp__supabase__list_tables
   └─ sanity check before type generation

6. Generate types via mcp__supabase__generate_typescript_types
   └─ write output to types/database.types.ts

7. Write types/index.ts (imports from database.types.ts + manual wrappers)
   └─ required before: lib/supabase.ts and lib/supabase-client.ts compile

8. Write lib/supabase.ts and lib/supabase-client.ts
   └─ required before: Phase 2 API routes

9. Write .env.example
   └─ INFR-02 artifact; no ordering dependency on above
```

---

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|------------|-----------|---------|----------|
| Node.js | npm / scaffold | Yes | v22.20.0 | — |
| npm | Package install | Yes | bundled with Node 22 | — |
| npx / create-next-app | App scaffold | Yes | latest via npx | — |
| Supabase MCP | All DB ops | Yes (connected per CLAUDE.md) | — | None; INFR-05 requires MCP |
| Internet (npm registry) | Package install | Assumed yes | — | — |

No missing dependencies identified. Supabase MCP is confirmed connected and scoped to this project per CLAUDE.md.

---

## Validation Architecture

### Test Framework

| Property | Value |
|----------|-------|
| Framework | None yet — scaffold creates app shell only; test framework to be evaluated |
| Config file | None (Wave 0 gap) |
| Quick run command | `npm run type-check` (tsc --noEmit) |
| Full suite command | `npm run build` (compilation + lint) |

For this phase, the meaningful validation is TypeScript compilation success and manual connection verification. There are no runtime unit tests to write for types and client singletons — validation is structural.

### Phase Requirements → Test Map

| Req ID | Behavior | Test Type | Automated Command | Notes |
|--------|----------|-----------|-------------------|-------|
| SCHM-01 | PostGIS extension enabled | smoke | `mcp__supabase__execute_sql: SELECT PostGIS_version()` | MCP query |
| SCHM-02 | reports table has correct columns | smoke | `mcp__supabase__list_tables` + column inspection | MCP query |
| SCHM-03 | illness_types seeded | smoke | `mcp__supabase__execute_sql: SELECT count(*) FROM illness_types` | Should return 5 |
| SCHM-04 | Indexes exist | smoke | `mcp__supabase__execute_sql: SELECT indexname FROM pg_indexes WHERE tablename='reports'` | MCP query |
| INFR-01 | App runs | manual | `npm run dev` — check no startup errors | Manual verify |
| INFR-02 | Env vars present | manual | Check .env.local populated | Manual verify |
| INFR-04 | Migration file committed | automated | `git status supabase/migrations/` | File must exist and be staged |
| INFR-05 | No `supabase db push` used | process | Code review — no supabase CLI invocations | Process gate |
| D-07 types | TypeScript compiles | automated | `npm run type-check` | Zero errors required |

### Wave 0 Gaps

- [ ] `npm run type-check` script — confirm it exists after scaffold, or add `"type-check": "tsc --noEmit"` to package.json scripts
- [ ] No unit test framework configured (not required for Phase 1 — structural validation via tsc is sufficient)

---

## Project Constraints (from CLAUDE.md)

All of the following directives apply to every task in this phase:

| Directive | Impact on This Phase |
|-----------|---------------------|
| Use MCP tools for all DB operations | `apply_migration` and `execute_sql` only — no CLI, no dashboard |
| Never `supabase db push` | Forbidden even if it seems faster |
| Never log IPs or PII | API routes in Phase 2 only; not directly applicable to schema work |
| All geo logic in `lib/queries.ts` | Not applicable to Phase 1 (queries are Phase 2); but set up `lib/queries.ts` as empty export to reserve the file |
| Before any Git operation: read git-workflow.md | Branch off main, feature branch `feature/database-foundation` |
| Never `git add .` | Stage specific files only |
| Shared files (package.json): coordinate out loud | D-01 touches package.json once; note this in plan |
| Service role key never in `NEXT_PUBLIC_` env vars | Enforced in lib/supabase.ts pattern |

---

## Sources

### Primary (HIGH confidence)
- Supabase PostGIS docs (https://supabase.com/docs/guides/database/extensions/postgis) — extension SQL, geography type, GiST index syntax
- Supabase RLS docs (https://supabase.com/docs/guides/database/postgres/row-level-security) — enable RLS, policy syntax for anon role
- Supabase TypeScript support docs (https://supabase.com/docs/reference/javascript/typescript-support) — createClient<Database> pattern
- npm registry (live query 2026-04-04) — confirmed versions: @supabase/supabase-js@2.101.1, maplibre-gl@5.22.0, next@16.2.2
- `npx create-next-app --help` (live CLI, 2026-04-04) — exact flags confirmed: --typescript, --tailwind, --eslint, --app, --disable-git, --yes
- GitHub discussion #30739 (supabase/supabase) — service role createClient pattern with auth options

### Secondary (MEDIUM confidence)
- GitHub discussion #41660 (supabase/supabase) — confirmed apply_migration does not write local files; two-step workflow required
- Supabase Realtime docs + community discussions — `alter publication supabase_realtime add table` syntax confirmed by multiple sources
- Supabase MCP docs (https://supabase.com/docs/guides/getting-started/mcp) — tool names confirmed (apply_migration, execute_sql, generate_typescript_types, list_tables)

### Tertiary (LOW confidence)
- None — all critical claims verified against primary or secondary sources

---

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH — versions confirmed via live npm registry query
- App scaffold command: HIGH — confirmed via live `npx create-next-app --help`
- MCP workflow: HIGH — confirmed by Supabase MCP docs + community discussion
- Schema SQL: HIGH — verified against Supabase PostGIS and RLS official docs
- TypeScript type generation workflow: HIGH — confirmed via Supabase TypeScript support docs
- Supabase client patterns: HIGH — confirmed via official docs + GitHub discussion

**Research date:** 2026-04-04
**Valid until:** 2026-05-04 (stable libraries; MCP tool API unlikely to change in 30 days)
