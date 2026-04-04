// All PostGIS queries live here — do not inline geo SQL in API routes.
// Implemented in Phase 2 (API Layer).

import crypto from 'crypto'
import { supabaseAdmin } from '@/lib/supabase'
import type { ReportRequest, HeatmapFeature } from '@/types'

// getActiveReports() — fetches active (not expired, not recovered) reports for /api/heatmap
export async function getActiveReports(): Promise<HeatmapFeature[]> {
  const { data, error } = await supabaseAdmin.rpc('get_active_reports')
  if (error) throw error
  if (!data) return []

  const now = Date.now()
  return (data as Array<{
    id: string
    lng: number
    lat: number
    created_at: string
    expires_at: string
    illness_type_name: string | null
    avg_duration_days: number | null
  }>).map((row) => {
    const ageHours = (now - new Date(row.created_at).getTime()) / (1000 * 60 * 60)
    const durationHours = (row.avg_duration_days ?? 5) * 24
    const weight = Math.max(0, Math.min(1, 1 - ageHours / durationHours))
    return {
      type: 'Feature' as const,
      geometry: { type: 'Point' as const, coordinates: [row.lng, row.lat] },
      properties: {
        weight,
        illness_type: row.illness_type_name ?? null,
        created_at: row.created_at,
      },
    }
  })
}

// insertReport() — inserts a fuzzed report, returns recovery code
export async function insertReport(req: ReportRequest): Promise<{ recoveryCode: string }> {
  // D-10: Apply location fuzzing ±200m (never done in the route)
  const angle = Math.random() * 2 * Math.PI
  const distance = Math.random() * 200
  const dLat = (distance * Math.cos(angle)) / 111320
  const dLng = (distance * Math.sin(angle)) / (111320 * Math.cos(req.lat * Math.PI / 180))
  const fuzzedLat = req.lat + dLat
  const fuzzedLng = req.lng + dLng

  // D-08: Generate 6-char recovery code, SHA-256 hash before storage
  const recoveryCode = crypto.randomBytes(4).toString('base64url').slice(0, 6).toUpperCase()
  const recoveryCodeHash = crypto.createHash('sha256').update(recoveryCode).digest('hex')

  // REPT-03: Compute expires_at based on illness duration
  // Accept either illness_type_id (UUID) or illness_type (name string from form)
  let resolvedIllnessTypeId: string | null = req.illness_type_id ?? null
  let durationDays = 5 // default for symptom-only submissions

  const illnessName = req.illness_type?.trim() ?? null
  if (illnessName) {
    // Resolve illness name → ID + duration
    const { data: illnessType } = await supabaseAdmin
      .from('illness_types')
      .select('id, avg_duration_days')
      .eq('name', illnessName)
      .single()
    if (illnessType) {
      resolvedIllnessTypeId = illnessType.id
      if (illnessType.avg_duration_days) {
        durationDays = illnessType.avg_duration_days
      }
    }
  } else if (resolvedIllnessTypeId != null && resolvedIllnessTypeId !== '') {
    const { data: illnessType } = await supabaseAdmin
      .from('illness_types')
      .select('avg_duration_days')
      .eq('id', resolvedIllnessTypeId)
      .single()
    if (illnessType?.avg_duration_days) {
      durationDays = illnessType.avg_duration_days
    }
  }
  const expiresAt = new Date(Date.now() + durationDays * 24 * 60 * 60 * 1000).toISOString()

  // D-02: illness_type_id is null for symptom-only submissions
  const { error } = await supabaseAdmin.from('reports').insert({
    illness_type_id: resolvedIllnessTypeId,
    symptoms: req.symptoms ?? [],
    location: `SRID=4326;POINT(${fuzzedLng} ${fuzzedLat})`,
    recovery_code_hash: recoveryCodeHash,
    expires_at: expiresAt,
    severity: req.severity ?? null,
    duration: req.duration ?? null,
  })
  if (error) throw error

  // D-08: Return plaintext code — NEVER store or log it
  return { recoveryCode }
}

// markRecovered() — sets recovered_at = now() by recovery_code_hash
export async function markRecovered(recoveryCode: string): Promise<boolean> {
  const hash = crypto.createHash('sha256').update(recoveryCode).digest('hex')
  const { data, error } = await supabaseAdmin
    .from('reports')
    .update({ recovered_at: new Date().toISOString() })
    .eq('recovery_code_hash', hash)
    .is('recovered_at', null)
    .select('id')
  if (error) throw error
  return (data?.length ?? 0) > 0
}
