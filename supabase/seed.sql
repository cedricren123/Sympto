-- Sympto seed data: ~200 Montreal illness reports for hackathon demo
-- Execute via Supabase MCP tools (DO NOT use supabase db seed)
-- ONE-TIME execution — no DELETE at top (safe to run once on a fresh database)
--
-- Distribution: ~160 active, ~30 recovered, ~10 expired
-- Neighborhoods: Plateau-Mont-Royal, Mile-End, Rosemont-La-Petite-Patrie,
--                Verdun, NDG, Downtown, Villeray, Hochelaga-Maisonneuve
-- Illness types: Flu ~35%, Cold ~30%, Gastro ~15%, COVID ~10%, Other ~5%, symptom-only ~5%
--
-- Note: uses random() for coordinate jitter (fine-grained position varies on each execution)
-- Note: uses sha256 for deterministic recovery code hashes (seed data only — not real codes)

INSERT INTO reports (illness_type_id, symptoms, location, recovery_code_hash, created_at, expires_at, recovered_at)
VALUES
  (
    (SELECT id FROM illness_types WHERE name = 'Flu'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5720 + (random()-0.5)*0.002, 45.5026 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-001'::bytea), 'hex'),
    now() - interval '0 hours',
    now() - interval '0 hours' + interval '7 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Flu'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5712 + (random()-0.5)*0.002, 45.5012 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-002'::bytea), 'hex'),
    now() - interval '0 hours',
    now() - interval '0 hours' + interval '7 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Flu'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5737 + (random()-0.5)*0.002, 45.5021 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-003'::bytea), 'hex'),
    now() - interval '1 hours',
    now() - interval '1 hours' + interval '7 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Flu'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5702 + (random()-0.5)*0.002, 45.5034 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-004'::bytea), 'hex'),
    now() - interval '1 hours',
    now() - interval '1 hours' + interval '7 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Cold'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5725 + (random()-0.5)*0.002, 45.4992 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-005'::bytea), 'hex'),
    now() - interval '2 hours',
    now() - interval '2 hours' + interval '5 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Cold'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5723 + (random()-0.5)*0.002, 45.5025 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-006'::bytea), 'hex'),
    now() - interval '2 hours',
    now() - interval '2 hours' + interval '5 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Cold'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5709 + (random()-0.5)*0.002, 45.5017 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-007'::bytea), 'hex'),
    now() - interval '2 hours',
    now() - interval '2 hours' + interval '5 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Cold'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5735 + (random()-0.5)*0.002, 45.5012 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-008'::bytea), 'hex'),
    now() - interval '3 hours',
    now() - interval '3 hours' + interval '5 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Gastro'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5712 + (random()-0.5)*0.002, 45.5041 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-009'::bytea), 'hex'),
    now() - interval '3 hours',
    now() - interval '3 hours' + interval '3 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Gastro'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5709 + (random()-0.5)*0.002, 45.4994 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-010'::bytea), 'hex'),
    now() - interval '4 hours',
    now() - interval '4 hours' + interval '3 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'COVID'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5725 + (random()-0.5)*0.002, 45.5022 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-011'::bytea), 'hex'),
    now() - interval '4 hours',
    now() - interval '4 hours' + interval '10 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Other'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5709 + (random()-0.5)*0.002, 45.5023 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-012'::bytea), 'hex'),
    now() - interval '4 hours',
    now() - interval '4 hours' + interval '5 days',
    NULL
  ),
  (
    NULL,
    ARRAY['Fever', 'Chills', 'Headache'],
    ST_SetSRID(ST_MakePoint(-73.5728 + (random()-0.5)*0.002, 45.5005 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-013'::bytea), 'hex'),
    now() - interval '5 hours',
    now() - interval '5 hours' + interval '5 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Flu'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5725 + (random()-0.5)*0.002, 45.5042 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-014'::bytea), 'hex'),
    now() - interval '5 hours',
    now() - interval '5 hours' + interval '7 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Flu'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5697 + (random()-0.5)*0.002, 45.5004 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-015'::bytea), 'hex'),
    now() - interval '6 hours',
    now() - interval '6 hours' + interval '7 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Flu'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5726 + (random()-0.5)*0.002, 45.5019 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-016'::bytea), 'hex'),
    now() - interval '6 hours',
    now() - interval '6 hours' + interval '7 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Flu'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5713 + (random()-0.5)*0.002, 45.5029 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-017'::bytea), 'hex'),
    now() - interval '6 hours',
    now() - interval '6 hours' + interval '7 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Flu'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5719 + (random()-0.5)*0.002, 45.5003 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-018'::bytea), 'hex'),
    now() - interval '7 hours',
    now() - interval '7 hours' + interval '7 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Cold'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5736 + (random()-0.5)*0.002, 45.5036 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-019'::bytea), 'hex'),
    now() - interval '7 hours',
    now() - interval '7 hours' + interval '5 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Cold'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5692 + (random()-0.5)*0.002, 45.5019 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-020'::bytea), 'hex'),
    now() - interval '8 hours',
    now() - interval '8 hours' + interval '5 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Cold'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5724 + (random()-0.5)*0.002, 45.5016 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-021'::bytea), 'hex'),
    now() - interval '8 hours',
    now() - interval '8 hours' + interval '5 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Cold'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5719 + (random()-0.5)*0.002, 45.5031 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-022'::bytea), 'hex'),
    now() - interval '8 hours',
    now() - interval '8 hours' + interval '5 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Gastro'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5710 + (random()-0.5)*0.002, 45.5006 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-023'::bytea), 'hex'),
    now() - interval '9 hours',
    now() - interval '9 hours' + interval '3 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Gastro'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5742 + (random()-0.5)*0.002, 45.5025 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-024'::bytea), 'hex'),
    now() - interval '9 hours',
    now() - interval '9 hours' + interval '3 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'COVID'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5696 + (random()-0.5)*0.002, 45.5034 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-025'::bytea), 'hex'),
    now() - interval '10 hours',
    now() - interval '10 hours' + interval '10 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'COVID'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5400 + (random()-0.5)*0.002, 45.5376 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-026'::bytea), 'hex'),
    now() - interval '10 hours',
    now() - interval '10 hours' + interval '10 days',
    NULL
  ),
  (
    NULL,
    ARRAY['Headache', 'Body aches'],
    ST_SetSRID(ST_MakePoint(-73.5392 + (random()-0.5)*0.002, 45.5362 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-027'::bytea), 'hex'),
    now() - interval '10 hours',
    now() - interval '10 hours' + interval '5 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Flu'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5417 + (random()-0.5)*0.002, 45.5371 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-028'::bytea), 'hex'),
    now() - interval '11 hours',
    now() - interval '11 hours' + interval '7 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Flu'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5382 + (random()-0.5)*0.002, 45.5384 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-029'::bytea), 'hex'),
    now() - interval '11 hours',
    now() - interval '11 hours' + interval '7 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Flu'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5405 + (random()-0.5)*0.002, 45.5342 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-030'::bytea), 'hex'),
    now() - interval '12 hours',
    now() - interval '12 hours' + interval '7 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Flu'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5403 + (random()-0.5)*0.002, 45.5375 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-031'::bytea), 'hex'),
    now() - interval '12 hours',
    now() - interval '12 hours' + interval '7 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Flu'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5389 + (random()-0.5)*0.002, 45.5367 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-032'::bytea), 'hex'),
    now() - interval '12 hours',
    now() - interval '12 hours' + interval '7 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Cold'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5415 + (random()-0.5)*0.002, 45.5362 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-033'::bytea), 'hex'),
    now() - interval '13 hours',
    now() - interval '13 hours' + interval '5 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Cold'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5392 + (random()-0.5)*0.002, 45.5391 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-034'::bytea), 'hex'),
    now() - interval '13 hours',
    now() - interval '13 hours' + interval '5 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Cold'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5389 + (random()-0.5)*0.002, 45.5344 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-035'::bytea), 'hex'),
    now() - interval '14 hours',
    now() - interval '14 hours' + interval '5 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Cold'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5405 + (random()-0.5)*0.002, 45.5372 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-036'::bytea), 'hex'),
    now() - interval '14 hours',
    now() - interval '14 hours' + interval '5 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Gastro'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5389 + (random()-0.5)*0.002, 45.5373 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-037'::bytea), 'hex'),
    now() - interval '14 hours',
    now() - interval '14 hours' + interval '3 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Gastro'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5408 + (random()-0.5)*0.002, 45.5355 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-038'::bytea), 'hex'),
    now() - interval '15 hours',
    now() - interval '15 hours' + interval '3 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Gastro'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5405 + (random()-0.5)*0.002, 45.5392 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-039'::bytea), 'hex'),
    now() - interval '15 hours',
    now() - interval '15 hours' + interval '3 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'COVID'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5377 + (random()-0.5)*0.002, 45.5354 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-040'::bytea), 'hex'),
    now() - interval '16 hours',
    now() - interval '16 hours' + interval '10 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Other'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5960 + (random()-0.5)*0.002, 45.5246 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-041'::bytea), 'hex'),
    now() - interval '16 hours',
    now() - interval '16 hours' + interval '5 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Flu'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5952 + (random()-0.5)*0.002, 45.5232 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-042'::bytea), 'hex'),
    now() - interval '16 hours',
    now() - interval '16 hours' + interval '7 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Flu'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5977 + (random()-0.5)*0.002, 45.5241 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-043'::bytea), 'hex'),
    now() - interval '17 hours',
    now() - interval '17 hours' + interval '7 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Flu'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5942 + (random()-0.5)*0.002, 45.5254 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-044'::bytea), 'hex'),
    now() - interval '17 hours',
    now() - interval '17 hours' + interval '7 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Flu'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5965 + (random()-0.5)*0.002, 45.5212 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-045'::bytea), 'hex'),
    now() - interval '18 hours',
    now() - interval '18 hours' + interval '7 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Flu'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5963 + (random()-0.5)*0.002, 45.5245 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-046'::bytea), 'hex'),
    now() - interval '18 hours',
    now() - interval '18 hours' + interval '7 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Cold'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5949 + (random()-0.5)*0.002, 45.5237 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-047'::bytea), 'hex'),
    now() - interval '18 hours',
    now() - interval '18 hours' + interval '5 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Cold'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5975 + (random()-0.5)*0.002, 45.5232 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-048'::bytea), 'hex'),
    now() - interval '19 hours',
    now() - interval '19 hours' + interval '5 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Cold'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5952 + (random()-0.5)*0.002, 45.5261 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-049'::bytea), 'hex'),
    now() - interval '19 hours',
    now() - interval '19 hours' + interval '5 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Cold'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5949 + (random()-0.5)*0.002, 45.5214 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-050'::bytea), 'hex'),
    now() - interval '20 hours',
    now() - interval '20 hours' + interval '5 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Cold'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5965 + (random()-0.5)*0.002, 45.5242 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-051'::bytea), 'hex'),
    now() - interval '20 hours',
    now() - interval '20 hours' + interval '5 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Gastro'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5949 + (random()-0.5)*0.002, 45.5243 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-052'::bytea), 'hex'),
    now() - interval '20 hours',
    now() - interval '20 hours' + interval '3 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Gastro'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5968 + (random()-0.5)*0.002, 45.5225 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-053'::bytea), 'hex'),
    now() - interval '21 hours',
    now() - interval '21 hours' + interval '3 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'COVID'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5965 + (random()-0.5)*0.002, 45.5262 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-054'::bytea), 'hex'),
    now() - interval '21 hours',
    now() - interval '21 hours' + interval '10 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Other'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5937 + (random()-0.5)*0.002, 45.5224 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-055'::bytea), 'hex'),
    now() - interval '22 hours',
    now() - interval '22 hours' + interval '5 days',
    NULL
  ),
  (
    NULL,
    ARRAY['Loss of taste/smell', 'Headache'],
    ST_SetSRID(ST_MakePoint(-73.5966 + (random()-0.5)*0.002, 45.5239 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-056'::bytea), 'hex'),
    now() - interval '22 hours',
    now() - interval '22 hours' + interval '5 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Flu'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5953 + (random()-0.5)*0.002, 45.5249 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-057'::bytea), 'hex'),
    now() - interval '22 hours',
    now() - interval '22 hours' + interval '7 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Flu'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5959 + (random()-0.5)*0.002, 45.5223 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-058'::bytea), 'hex'),
    now() - interval '23 hours',
    now() - interval '23 hours' + interval '7 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Flu'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5976 + (random()-0.5)*0.002, 45.5256 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-059'::bytea), 'hex'),
    now() - interval '23 hours',
    now() - interval '23 hours' + interval '7 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Flu'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5932 + (random()-0.5)*0.002, 45.5239 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-060'::bytea), 'hex'),
    now() - interval '24 hours',
    now() - interval '24 hours' + interval '7 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Flu'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5964 + (random()-0.5)*0.002, 45.5236 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-061'::bytea), 'hex'),
    now() - interval '24 hours',
    now() - interval '24 hours' + interval '7 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Cold'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5959 + (random()-0.5)*0.002, 45.5251 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-062'::bytea), 'hex'),
    now() - interval '24 hours',
    now() - interval '24 hours' + interval '5 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Cold'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5950 + (random()-0.5)*0.002, 45.5226 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-063'::bytea), 'hex'),
    now() - interval '25 hours',
    now() - interval '25 hours' + interval '5 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Cold'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5982 + (random()-0.5)*0.002, 45.5245 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-064'::bytea), 'hex'),
    now() - interval '25 hours',
    now() - interval '25 hours' + interval '5 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Cold'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5936 + (random()-0.5)*0.002, 45.5254 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-065'::bytea), 'hex'),
    now() - interval '26 hours',
    now() - interval '26 hours' + interval '5 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Gastro'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5962 + (random()-0.5)*0.002, 45.5235 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-066'::bytea), 'hex'),
    now() - interval '26 hours',
    now() - interval '26 hours' + interval '3 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Gastro'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5965 + (random()-0.5)*0.002, 45.5250 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-067'::bytea), 'hex'),
    now() - interval '26 hours',
    now() - interval '26 hours' + interval '3 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'COVID'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5944 + (random()-0.5)*0.002, 45.5234 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-068'::bytea), 'hex'),
    now() - interval '27 hours',
    now() - interval '27 hours' + interval '10 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'COVID'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5981 + (random()-0.5)*0.002, 45.5232 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-069'::bytea), 'hex'),
    now() - interval '27 hours',
    now() - interval '27 hours' + interval '10 days',
    NULL
  ),
  (
    NULL,
    ARRAY['Stomach cramps', 'Nausea/vomiting'],
    ST_SetSRID(ST_MakePoint(-73.5947 + (random()-0.5)*0.002, 45.5265 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-070'::bytea), 'hex'),
    now() - interval '28 hours',
    now() - interval '28 hours' + interval '5 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Flu'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.6200 + (random()-0.5)*0.002, 45.4737 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-071'::bytea), 'hex'),
    now() - interval '28 hours',
    now() - interval '28 hours' + interval '7 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Flu'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.6191 + (random()-0.5)*0.002, 45.4720 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-072'::bytea), 'hex'),
    now() - interval '28 hours',
    now() - interval '28 hours' + interval '7 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Flu'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.6221 + (random()-0.5)*0.002, 45.4732 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-073'::bytea), 'hex'),
    now() - interval '29 hours',
    now() - interval '29 hours' + interval '7 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Flu'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.6178 + (random()-0.5)*0.002, 45.4747 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-074'::bytea), 'hex'),
    now() - interval '29 hours',
    now() - interval '29 hours' + interval '7 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Flu'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.6206 + (random()-0.5)*0.002, 45.4696 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-075'::bytea), 'hex'),
    now() - interval '30 hours',
    now() - interval '30 hours' + interval '7 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Cold'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.6204 + (random()-0.5)*0.002, 45.4736 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-076'::bytea), 'hex'),
    now() - interval '30 hours',
    now() - interval '30 hours' + interval '5 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Cold'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.6186 + (random()-0.5)*0.002, 45.4726 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-077'::bytea), 'hex'),
    now() - interval '30 hours',
    now() - interval '30 hours' + interval '5 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Cold'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.6219 + (random()-0.5)*0.002, 45.4720 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-078'::bytea), 'hex'),
    now() - interval '31 hours',
    now() - interval '31 hours' + interval '5 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Cold'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.6190 + (random()-0.5)*0.002, 45.4756 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-079'::bytea), 'hex'),
    now() - interval '31 hours',
    now() - interval '31 hours' + interval '5 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Gastro'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.6187 + (random()-0.5)*0.002, 45.4698 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-080'::bytea), 'hex'),
    now() - interval '32 hours',
    now() - interval '32 hours' + interval '3 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Gastro'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.6206 + (random()-0.5)*0.002, 45.4733 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-081'::bytea), 'hex'),
    now() - interval '32 hours',
    now() - interval '32 hours' + interval '3 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'COVID'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.6187 + (random()-0.5)*0.002, 45.4734 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-082'::bytea), 'hex'),
    now() - interval '32 hours',
    now() - interval '32 hours' + interval '10 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'COVID'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.6211 + (random()-0.5)*0.002, 45.4712 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-083'::bytea), 'hex'),
    now() - interval '33 hours',
    now() - interval '33 hours' + interval '10 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Other'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.6206 + (random()-0.5)*0.002, 45.4757 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-084'::bytea), 'hex'),
    now() - interval '33 hours',
    now() - interval '33 hours' + interval '5 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Flu'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.6171 + (random()-0.5)*0.002, 45.4710 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-085'::bytea), 'hex'),
    now() - interval '34 hours',
    now() - interval '34 hours' + interval '7 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Flu'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.6207 + (random()-0.5)*0.002, 45.4729 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-086'::bytea), 'hex'),
    now() - interval '34 hours',
    now() - interval '34 hours' + interval '7 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Flu'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.6191 + (random()-0.5)*0.002, 45.4741 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-087'::bytea), 'hex'),
    now() - interval '34 hours',
    now() - interval '34 hours' + interval '7 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Flu'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.6199 + (random()-0.5)*0.002, 45.4709 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-088'::bytea), 'hex'),
    now() - interval '35 hours',
    now() - interval '35 hours' + interval '7 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Flu'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.6220 + (random()-0.5)*0.002, 45.4750 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-089'::bytea), 'hex'),
    now() - interval '35 hours',
    now() - interval '35 hours' + interval '7 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Cold'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.6165 + (random()-0.5)*0.002, 45.4728 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-090'::bytea), 'hex'),
    now() - interval '36 hours',
    now() - interval '36 hours' + interval '5 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Cold'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5800 + (random()-0.5)*0.002, 45.5227 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-091'::bytea), 'hex'),
    now() - interval '36 hours',
    now() - interval '36 hours' + interval '5 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Cold'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5791 + (random()-0.5)*0.002, 45.5210 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-092'::bytea), 'hex'),
    now() - interval '36 hours',
    now() - interval '36 hours' + interval '5 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Cold'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5821 + (random()-0.5)*0.002, 45.5222 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-093'::bytea), 'hex'),
    now() - interval '37 hours',
    now() - interval '37 hours' + interval '5 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Cold'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5778 + (random()-0.5)*0.002, 45.5237 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-094'::bytea), 'hex'),
    now() - interval '37 hours',
    now() - interval '37 hours' + interval '5 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Gastro'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5806 + (random()-0.5)*0.002, 45.5186 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-095'::bytea), 'hex'),
    now() - interval '38 hours',
    now() - interval '38 hours' + interval '3 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Gastro'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5804 + (random()-0.5)*0.002, 45.5226 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-096'::bytea), 'hex'),
    now() - interval '38 hours',
    now() - interval '38 hours' + interval '3 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'COVID'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5786 + (random()-0.5)*0.002, 45.5216 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-097'::bytea), 'hex'),
    now() - interval '38 hours',
    now() - interval '38 hours' + interval '10 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Other'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5819 + (random()-0.5)*0.002, 45.5210 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-098'::bytea), 'hex'),
    now() - interval '39 hours',
    now() - interval '39 hours' + interval '5 days',
    NULL
  ),
  (
    NULL,
    ARRAY['Headache', 'Body aches'],
    ST_SetSRID(ST_MakePoint(-73.5790 + (random()-0.5)*0.002, 45.5246 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-099'::bytea), 'hex'),
    now() - interval '39 hours',
    now() - interval '39 hours' + interval '5 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Flu'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5787 + (random()-0.5)*0.002, 45.5188 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-100'::bytea), 'hex'),
    now() - interval '40 hours',
    now() - interval '40 hours' + interval '7 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Flu'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5806 + (random()-0.5)*0.002, 45.5223 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-101'::bytea), 'hex'),
    now() - interval '40 hours',
    now() - interval '40 hours' + interval '7 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Flu'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5787 + (random()-0.5)*0.002, 45.5224 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-102'::bytea), 'hex'),
    now() - interval '40 hours',
    now() - interval '40 hours' + interval '7 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Flu'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5811 + (random()-0.5)*0.002, 45.5202 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-103'::bytea), 'hex'),
    now() - interval '41 hours',
    now() - interval '41 hours' + interval '7 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Flu'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5806 + (random()-0.5)*0.002, 45.5247 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-104'::bytea), 'hex'),
    now() - interval '41 hours',
    now() - interval '41 hours' + interval '7 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Cold'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5771 + (random()-0.5)*0.002, 45.5200 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-105'::bytea), 'hex'),
    now() - interval '42 hours',
    now() - interval '42 hours' + interval '5 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Cold'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5807 + (random()-0.5)*0.002, 45.5219 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-106'::bytea), 'hex'),
    now() - interval '42 hours',
    now() - interval '42 hours' + interval '5 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Cold'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5791 + (random()-0.5)*0.002, 45.5231 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-107'::bytea), 'hex'),
    now() - interval '42 hours',
    now() - interval '42 hours' + interval '5 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Cold'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5799 + (random()-0.5)*0.002, 45.5199 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-108'::bytea), 'hex'),
    now() - interval '43 hours',
    now() - interval '43 hours' + interval '5 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Gastro'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5820 + (random()-0.5)*0.002, 45.5240 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-109'::bytea), 'hex'),
    now() - interval '43 hours',
    now() - interval '43 hours' + interval '3 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Gastro'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5765 + (random()-0.5)*0.002, 45.5218 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-110'::bytea), 'hex'),
    now() - interval '44 hours',
    now() - interval '44 hours' + interval '3 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'COVID'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5805 + (random()-0.5)*0.002, 45.5216 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-111'::bytea), 'hex'),
    now() - interval '44 hours',
    now() - interval '44 hours' + interval '10 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Other'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5798 + (random()-0.5)*0.002, 45.5234 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-112'::bytea), 'hex'),
    now() - interval '44 hours',
    now() - interval '44 hours' + interval '5 days',
    NULL
  ),
  (
    NULL,
    ARRAY['Fever', 'Cough', 'Fatigue'],
    ST_SetSRID(ST_MakePoint(-73.5788 + (random()-0.5)*0.002, 45.5203 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-113'::bytea), 'hex'),
    now() - interval '45 hours',
    now() - interval '45 hours' + interval '5 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Flu'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5827 + (random()-0.5)*0.002, 45.5226 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-114'::bytea), 'hex'),
    now() - interval '45 hours',
    now() - interval '45 hours' + interval '7 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Flu'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5770 + (random()-0.5)*0.002, 45.5237 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-115'::bytea), 'hex'),
    now() - interval '46 hours',
    now() - interval '46 hours' + interval '7 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Flu'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5802 + (random()-0.5)*0.002, 45.5213 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-116'::bytea), 'hex'),
    now() - interval '46 hours',
    now() - interval '46 hours' + interval '7 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Flu'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5806 + (random()-0.5)*0.002, 45.5233 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-117'::bytea), 'hex'),
    now() - interval '46 hours',
    now() - interval '46 hours' + interval '7 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Flu'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5781 + (random()-0.5)*0.002, 45.5212 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-118'::bytea), 'hex'),
    now() - interval '47 hours',
    now() - interval '47 hours' + interval '7 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Cold'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5826 + (random()-0.5)*0.002, 45.5210 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-119'::bytea), 'hex'),
    now() - interval '47 hours',
    now() - interval '47 hours' + interval '5 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Cold'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5784 + (random()-0.5)*0.002, 45.5251 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-120'::bytea), 'hex'),
    now() - interval '48 hours',
    now() - interval '48 hours' + interval '5 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Cold'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5798 + (random()-0.5)*0.002, 45.5213 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-121'::bytea), 'hex'),
    now() - interval '48 hours',
    now() - interval '48 hours' + interval '5 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Cold'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5812 + (random()-0.5)*0.002, 45.5228 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-122'::bytea), 'hex'),
    now() - interval '49 hours',
    now() - interval '49 hours' + interval '5 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Gastro'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5779 + (random()-0.5)*0.002, 45.5224 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-123'::bytea), 'hex'),
    now() - interval '50 hours',
    now() - interval '50 hours' + interval '3 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Gastro'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5817 + (random()-0.5)*0.002, 45.5198 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-124'::bytea), 'hex'),
    now() - interval '52 hours',
    now() - interval '52 hours' + interval '3 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'COVID'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5803 + (random()-0.5)*0.002, 45.5255 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-125'::bytea), 'hex'),
    now() - interval '53 hours',
    now() - interval '53 hours' + interval '10 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'COVID'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5750 + (random()-0.5)*0.002, 45.5368 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-126'::bytea), 'hex'),
    now() - interval '54 hours',
    now() - interval '54 hours' + interval '10 days',
    NULL
  ),
  (
    NULL,
    ARRAY['Shortness of breath', 'Fatigue', 'Cough'],
    ST_SetSRID(ST_MakePoint(-73.5739 + (random()-0.5)*0.002, 45.5348 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-127'::bytea), 'hex'),
    now() - interval '55 hours',
    now() - interval '55 hours' + interval '5 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Flu'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5775 + (random()-0.5)*0.002, 45.5362 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-128'::bytea), 'hex'),
    now() - interval '56 hours',
    now() - interval '56 hours' + interval '7 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Flu'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5723 + (random()-0.5)*0.002, 45.5380 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-129'::bytea), 'hex'),
    now() - interval '58 hours',
    now() - interval '58 hours' + interval '7 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Flu'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5757 + (random()-0.5)*0.002, 45.5319 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-130'::bytea), 'hex'),
    now() - interval '59 hours',
    now() - interval '59 hours' + interval '7 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Flu'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5755 + (random()-0.5)*0.002, 45.5367 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-131'::bytea), 'hex'),
    now() - interval '60 hours',
    now() - interval '60 hours' + interval '7 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Flu'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5734 + (random()-0.5)*0.002, 45.5356 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-132'::bytea), 'hex'),
    now() - interval '61 hours',
    now() - interval '61 hours' + interval '7 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Cold'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5772 + (random()-0.5)*0.002, 45.5348 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-133'::bytea), 'hex'),
    now() - interval '62 hours',
    now() - interval '62 hours' + interval '5 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Cold'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5739 + (random()-0.5)*0.002, 45.5392 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-134'::bytea), 'hex'),
    now() - interval '64 hours',
    now() - interval '64 hours' + interval '5 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Cold'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5734 + (random()-0.5)*0.002, 45.5321 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-135'::bytea), 'hex'),
    now() - interval '65 hours',
    now() - interval '65 hours' + interval '5 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Cold'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5758 + (random()-0.5)*0.002, 45.5364 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-136'::bytea), 'hex'),
    now() - interval '66 hours',
    now() - interval '66 hours' + interval '5 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Gastro'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5734 + (random()-0.5)*0.002, 45.5365 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-137'::bytea), 'hex'),
    now() - interval '67 hours',
    now() - interval '67 hours' + interval '3 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Gastro'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5763 + (random()-0.5)*0.002, 45.5338 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-138'::bytea), 'hex'),
    now() - interval '68 hours',
    now() - interval '68 hours' + interval '3 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Gastro'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5757 + (random()-0.5)*0.002, 45.5393 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-139'::bytea), 'hex'),
    now() - interval '70 hours',
    now() - interval '70 hours' + interval '3 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'COVID'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5716 + (random()-0.5)*0.002, 45.5336 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-140'::bytea), 'hex'),
    now() - interval '71 hours',
    now() - interval '71 hours' + interval '10 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Other'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5758 + (random()-0.5)*0.002, 45.5359 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-141'::bytea), 'hex'),
    now() - interval '72 hours',
    now() - interval '72 hours' + interval '5 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Flu'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5739 + (random()-0.5)*0.002, 45.5373 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-142'::bytea), 'hex'),
    now() - interval '73 hours',
    now() - interval '73 hours' + interval '7 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Flu'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5749 + (random()-0.5)*0.002, 45.5335 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-143'::bytea), 'hex'),
    now() - interval '74 hours',
    now() - interval '74 hours' + interval '7 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Flu'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5774 + (random()-0.5)*0.002, 45.5384 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-144'::bytea), 'hex'),
    now() - interval '76 hours',
    now() - interval '76 hours' + interval '7 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Flu'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5708 + (random()-0.5)*0.002, 45.5358 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-145'::bytea), 'hex'),
    now() - interval '77 hours',
    now() - interval '77 hours' + interval '7 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Flu'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5756 + (random()-0.5)*0.002, 45.5355 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-146'::bytea), 'hex'),
    now() - interval '78 hours',
    now() - interval '78 hours' + interval '7 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Cold'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5748 + (random()-0.5)*0.002, 45.5377 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-147'::bytea), 'hex'),
    now() - interval '79 hours',
    now() - interval '79 hours' + interval '5 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Cold'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5736 + (random()-0.5)*0.002, 45.5339 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-148'::bytea), 'hex'),
    now() - interval '80 hours',
    now() - interval '80 hours' + interval '5 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Cold'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5783 + (random()-0.5)*0.002, 45.5367 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-149'::bytea), 'hex'),
    now() - interval '82 hours',
    now() - interval '82 hours' + interval '5 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Cold'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5714 + (random()-0.5)*0.002, 45.5381 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-150'::bytea), 'hex'),
    now() - interval '83 hours',
    now() - interval '83 hours' + interval '5 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Cold'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5753 + (random()-0.5)*0.002, 45.5352 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-151'::bytea), 'hex'),
    now() - interval '84 hours',
    now() - interval '84 hours' + interval '5 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Gastro'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5757 + (random()-0.5)*0.002, 45.5375 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-152'::bytea), 'hex'),
    now() - interval '85 hours',
    now() - interval '85 hours' + interval '3 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Gastro'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5727 + (random()-0.5)*0.002, 45.5350 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-153'::bytea), 'hex'),
    now() - interval '86 hours',
    now() - interval '86 hours' + interval '3 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'COVID'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5782 + (random()-0.5)*0.002, 45.5349 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-154'::bytea), 'hex'),
    now() - interval '88 hours',
    now() - interval '88 hours' + interval '10 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Other'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5731 + (random()-0.5)*0.002, 45.5397 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-155'::bytea), 'hex'),
    now() - interval '89 hours',
    now() - interval '89 hours' + interval '5 days',
    NULL
  ),
  (
    NULL,
    ARRAY['Sore throat', 'Runny nose', 'Fatigue'],
    ST_SetSRID(ST_MakePoint(-73.5748 + (random()-0.5)*0.002, 45.5352 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-156'::bytea), 'hex'),
    now() - interval '90 hours',
    now() - interval '90 hours' + interval '5 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Flu'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5764 + (random()-0.5)*0.002, 45.5369 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-157'::bytea), 'hex'),
    now() - interval '91 hours',
    now() - interval '91 hours' + interval '7 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Flu'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5725 + (random()-0.5)*0.002, 45.5364 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-158'::bytea), 'hex'),
    now() - interval '92 hours',
    now() - interval '92 hours' + interval '7 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Flu'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5770 + (random()-0.5)*0.002, 45.5333 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-159'::bytea), 'hex'),
    now() - interval '94 hours',
    now() - interval '94 hours' + interval '7 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Flu'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5754 + (random()-0.5)*0.002, 45.5402 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-160'::bytea), 'hex'),
    now() - interval '95 hours',
    now() - interval '95 hours' + interval '7 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Flu'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5710 + (random()-0.5)*0.002, 45.4576 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-161'::bytea), 'hex'),
    now() - interval '96 hours',
    now() - interval '96 hours' + interval '7 days',
    now() - interval '67 hours'
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Cold'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.6140 + (random()-0.5)*0.002, 45.5436 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-162'::bytea), 'hex'),
    now() - interval '97 hours',
    now() - interval '97 hours' + interval '5 days',
    now() - interval '67 hours'
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Cold'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5702 + (random()-0.5)*0.002, 45.4562 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-163'::bytea), 'hex'),
    now() - interval '98 hours',
    now() - interval '98 hours' + interval '5 days',
    now() - interval '68 hours'
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Cold'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.6132 + (random()-0.5)*0.002, 45.5422 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-164'::bytea), 'hex'),
    now() - interval '100 hours',
    now() - interval '100 hours' + interval '5 days',
    now() - interval '70 hours'
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Cold'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5727 + (random()-0.5)*0.002, 45.4571 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-165'::bytea), 'hex'),
    now() - interval '101 hours',
    now() - interval '101 hours' + interval '5 days',
    now() - interval '70 hours'
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Gastro'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.6157 + (random()-0.5)*0.002, 45.5431 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-166'::bytea), 'hex'),
    now() - interval '102 hours',
    now() - interval '102 hours' + interval '3 days',
    now() - interval '71 hours'
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Gastro'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5692 + (random()-0.5)*0.002, 45.4584 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-167'::bytea), 'hex'),
    now() - interval '103 hours',
    now() - interval '103 hours' + interval '3 days',
    now() - interval '72 hours'
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'COVID'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.6122 + (random()-0.5)*0.002, 45.5444 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-168'::bytea), 'hex'),
    now() - interval '104 hours',
    now() - interval '104 hours' + interval '10 days',
    now() - interval '72 hours'
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'COVID'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5715 + (random()-0.5)*0.002, 45.4542 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-169'::bytea), 'hex'),
    now() - interval '106 hours',
    now() - interval '106 hours' + interval '10 days',
    now() - interval '74 hours'
  ),
  (
    NULL,
    ARRAY['Nausea/vomiting', 'Diarrhea'],
    ST_SetSRID(ST_MakePoint(-73.6145 + (random()-0.5)*0.002, 45.5402 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-170'::bytea), 'hex'),
    now() - interval '107 hours',
    now() - interval '107 hours' + interval '5 days',
    now() - interval '74 hours'
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Flu'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5713 + (random()-0.5)*0.002, 45.4575 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-171'::bytea), 'hex'),
    now() - interval '108 hours',
    now() - interval '108 hours' + interval '7 days',
    now() - interval '75 hours'
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Flu'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.6143 + (random()-0.5)*0.002, 45.5435 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-172'::bytea), 'hex'),
    now() - interval '109 hours',
    now() - interval '109 hours' + interval '7 days',
    now() - interval '76 hours'
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Flu'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5699 + (random()-0.5)*0.002, 45.4567 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-173'::bytea), 'hex'),
    now() - interval '110 hours',
    now() - interval '110 hours' + interval '7 days',
    now() - interval '77 hours'
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Flu'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.6129 + (random()-0.5)*0.002, 45.5427 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-174'::bytea), 'hex'),
    now() - interval '112 hours',
    now() - interval '112 hours' + interval '7 days',
    now() - interval '78 hours'
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Flu'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5725 + (random()-0.5)*0.002, 45.4562 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-175'::bytea), 'hex'),
    now() - interval '113 hours',
    now() - interval '113 hours' + interval '7 days',
    now() - interval '79 hours'
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Cold'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.6155 + (random()-0.5)*0.002, 45.5422 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-176'::bytea), 'hex'),
    now() - interval '114 hours',
    now() - interval '114 hours' + interval '5 days',
    now() - interval '79 hours'
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Cold'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5702 + (random()-0.5)*0.002, 45.4591 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-177'::bytea), 'hex'),
    now() - interval '115 hours',
    now() - interval '115 hours' + interval '5 days',
    now() - interval '80 hours'
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Cold'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.6132 + (random()-0.5)*0.002, 45.5451 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-178'::bytea), 'hex'),
    now() - interval '116 hours',
    now() - interval '116 hours' + interval '5 days',
    now() - interval '81 hours'
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Cold'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5699 + (random()-0.5)*0.002, 45.4544 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-179'::bytea), 'hex'),
    now() - interval '118 hours',
    now() - interval '118 hours' + interval '5 days',
    now() - interval '82 hours'
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Gastro'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.6129 + (random()-0.5)*0.002, 45.5404 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-180'::bytea), 'hex'),
    now() - interval '119 hours',
    now() - interval '119 hours' + interval '3 days',
    now() - interval '83 hours'
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Gastro'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5715 + (random()-0.5)*0.002, 45.4572 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-181'::bytea), 'hex'),
    now() - interval '120 hours',
    now() - interval '120 hours' + interval '3 days',
    now() - interval '84 hours'
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'COVID'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.6145 + (random()-0.5)*0.002, 45.5432 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-182'::bytea), 'hex'),
    now() - interval '122 hours',
    now() - interval '122 hours' + interval '10 days',
    now() - interval '85 hours'
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'COVID'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5699 + (random()-0.5)*0.002, 45.4573 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-183'::bytea), 'hex'),
    now() - interval '125 hours',
    now() - interval '125 hours' + interval '10 days',
    now() - interval '87 hours'
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Other'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.6129 + (random()-0.5)*0.002, 45.5433 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-184'::bytea), 'hex'),
    now() - interval '127 hours',
    now() - interval '127 hours' + interval '5 days',
    now() - interval '88 hours'
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Flu'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5718 + (random()-0.5)*0.002, 45.4555 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-185'::bytea), 'hex'),
    now() - interval '130 hours',
    now() - interval '130 hours' + interval '7 days',
    now() - interval '91 hours'
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Flu'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.6148 + (random()-0.5)*0.002, 45.5415 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-186'::bytea), 'hex'),
    now() - interval '132 hours',
    now() - interval '132 hours' + interval '7 days',
    now() - interval '92 hours'
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Flu'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5715 + (random()-0.5)*0.002, 45.4592 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-187'::bytea), 'hex'),
    now() - interval '134 hours',
    now() - interval '134 hours' + interval '7 days',
    now() - interval '93 hours'
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Flu'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.6145 + (random()-0.5)*0.002, 45.5452 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-188'::bytea), 'hex'),
    now() - interval '137 hours',
    now() - interval '137 hours' + interval '7 days',
    now() - interval '95 hours'
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Flu'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5687 + (random()-0.5)*0.002, 45.4554 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-189'::bytea), 'hex'),
    now() - interval '139 hours',
    now() - interval '139 hours' + interval '7 days',
    now() - interval '97 hours'
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Cold'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.6117 + (random()-0.5)*0.002, 45.5414 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-190'::bytea), 'hex'),
    now() - interval '142 hours',
    now() - interval '142 hours' + interval '5 days',
    now() - interval '99 hours'
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Cold'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5716 + (random()-0.5)*0.002, 45.4569 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-191'::bytea), 'hex'),
    now() - interval '188 hours',
    now() - interval '188 hours' + interval '5 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Cold'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.6146 + (random()-0.5)*0.002, 45.5429 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-192'::bytea), 'hex'),
    now() - interval '190 hours',
    now() - interval '190 hours' + interval '5 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Cold'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5703 + (random()-0.5)*0.002, 45.4579 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-193'::bytea), 'hex'),
    now() - interval '192 hours',
    now() - interval '192 hours' + interval '5 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Cold'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.6133 + (random()-0.5)*0.002, 45.5439 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-194'::bytea), 'hex'),
    now() - interval '194 hours',
    now() - interval '194 hours' + interval '5 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Gastro'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5709 + (random()-0.5)*0.002, 45.4553 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-195'::bytea), 'hex'),
    now() - interval '148 hours',
    now() - interval '148 hours' + interval '3 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Gastro'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.6139 + (random()-0.5)*0.002, 45.5413 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-196'::bytea), 'hex'),
    now() - interval '150 hours',
    now() - interval '150 hours' + interval '3 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'COVID'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.5726 + (random()-0.5)*0.002, 45.4586 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-197'::bytea), 'hex'),
    now() - interval '320 hours',
    now() - interval '320 hours' + interval '10 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Other'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.6156 + (random()-0.5)*0.002, 45.5446 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-198'::bytea), 'hex'),
    now() - interval '202 hours',
    now() - interval '202 hours' + interval '5 days',
    NULL
  ),
  (
    NULL,
    ARRAY['Shortness of breath', 'Fatigue', 'Cough'],
    ST_SetSRID(ST_MakePoint(-73.5682 + (random()-0.5)*0.002, 45.4569 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-199'::bytea), 'hex'),
    now() - interval '204 hours',
    now() - interval '204 hours' + interval '5 days',
    NULL
  ),
  (
    (SELECT id FROM illness_types WHERE name = 'Flu'),
    ARRAY[]::text[],
    ST_SetSRID(ST_MakePoint(-73.6112 + (random()-0.5)*0.002, 45.5429 + (random()-0.5)*0.002), 4326),
    encode(sha256('seed-200'::bytea), 'hex'),
    now() - interval '254 hours',
    now() - interval '254 hours' + interval '7 days',
    NULL
  )
;
