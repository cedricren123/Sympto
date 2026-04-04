import type { Database } from './database.types'

// Re-export generated row types for convenience
export type Report = Database['public']['Tables']['reports']['Row']
export type IllnessType = Database['public']['Tables']['illness_types']['Row']
export type ReportInsert = Database['public']['Tables']['reports']['Insert']

// Manual application-layer types (not in DB schema)

export interface ReportRequest {
  illness_type_id?: string | null  // nullable per D-02 (symptom-only path)
  illness_type?: string | null     // illness name (e.g. "Flu") — resolved to ID in queries.ts
  symptoms?: string[]              // text[] per D-03
  severity?: string | null        // "mild" | "moderate" | "severe"
  duration?: string | null        // "Today" | "1–2 days ago" | "3–5 days ago" | "6+ days ago"
  lat: number
  lng: number
}

export interface RecoverRequest {
  recovery_code: string  // 6-char plaintext; SHA-256 hashed in the API route (never stored)
}

export interface HeatmapFeature {
  type: 'Feature'
  geometry: {
    type: 'Point'
    coordinates: [number, number]  // [lng, lat] — GeoJSON convention
  }
  properties: {
    weight: number              // 0–1 recency weight for heatmap intensity
    illness_type?: string | null
    created_at?: string | null
  }
}
