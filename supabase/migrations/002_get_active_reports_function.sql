-- Migration: create get_active_reports Postgres function
-- Required by lib/queries.ts → supabaseAdmin.rpc('get_active_reports')
-- Execute via Supabase MCP: mcp__supabase__execute_sql

CREATE OR REPLACE FUNCTION get_active_reports()
RETURNS TABLE (
  id uuid,
  lng float8,
  lat float8,
  created_at timestamptz,
  expires_at timestamptz,
  illness_type_name text,
  avg_duration_days integer
)
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
  SELECT
    r.id,
    ST_X(r.location::geometry) AS lng,
    ST_Y(r.location::geometry) AS lat,
    r.created_at,
    r.expires_at,
    it.name AS illness_type_name,
    it.avg_duration_days
  FROM reports r
  LEFT JOIN illness_types it ON it.id = r.illness_type_id
  WHERE r.recovered_at IS NULL
    AND r.expires_at > now();
$$;
