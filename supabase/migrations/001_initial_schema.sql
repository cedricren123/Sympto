-- Enable PostGIS
create extension if not exists postgis with schema extensions;

-- Lookup table for illness types and their durations
create table public.illness_types (
  id                uuid primary key default gen_random_uuid(),
  name              text not null unique,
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

-- Spatial index (required for ST_DWithin queries — standard btree does not support geography)
create index reports_location_idx      on public.reports using gist (location);
-- Btree indexes for active-report filtering (WHERE expires_at > now() AND recovered_at IS NULL)
create index reports_expires_at_idx    on public.reports (expires_at);
create index reports_recovered_at_idx  on public.reports (recovered_at);

-- Enable RLS (tables created via SQL do NOT have RLS enabled by default)
alter table public.reports enable row level security;

-- Anon: INSERT only (no UPDATE, no DELETE — per D-05)
-- Recovery updates go through service role key in lib/supabase.ts (per D-06)
create policy "anon can insert reports"
  on public.reports for insert
  to anon
  with check (true);

-- Anon: SELECT active reports only (not expired, not recovered)
create policy "anon can read active reports"
  on public.reports for select
  to anon
  using (
    expires_at > now()
    and recovered_at is null
  );

-- Enable Realtime (must be explicit — new tables are NOT added to the publication by default)
-- Without this, browser Realtime subscriptions connect but receive no INSERT events
alter publication supabase_realtime add table public.reports;

-- Seed illness types
insert into public.illness_types (name, avg_duration_days) values
  ('Cold',   5),
  ('Flu',    7),
  ('Gastro', 3),
  ('COVID',  10),
  ('Other',  5);
