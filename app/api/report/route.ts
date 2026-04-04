import { NextResponse } from 'next/server'
import { insertReport } from '@/lib/queries'
import type { ReportRequest } from '@/types'

export async function POST(request: Request) {
  try {
    const body = await request.json() as ReportRequest

    // D-04: Validate lat/lng are numbers
    if (typeof body.lat !== 'number' || typeof body.lng !== 'number' || isNaN(body.lat) || isNaN(body.lng)) {
      return NextResponse.json('Invalid coordinates', { status: 400 })
    }

    // D-03: Montreal bounds check
    if (body.lat < 45.4 || body.lat > 45.7 || body.lng < -74.0 || body.lng > -73.4) {
      return NextResponse.json('Coordinates outside Montreal', { status: 400 })
    }

    // D-04: At least one of illness_type_id, illness_type (name), or symptoms must be present
    const hasIllnessTypeId = body.illness_type_id != null && body.illness_type_id !== ''
    const hasIllnessName = typeof body.illness_type === 'string' && body.illness_type.trim() !== ''
    const hasSymptoms = Array.isArray(body.symptoms) && body.symptoms.length > 0
    if (!hasIllnessTypeId && !hasIllnessName && !hasSymptoms) {
      return NextResponse.json('Must provide illness_type_id, illness_type, or symptoms', { status: 400 })
    }

    const result = await insertReport(body)
    return NextResponse.json({ recoveryCode: result.recoveryCode })
  } catch {
    return NextResponse.json('Internal server error', { status: 500 })
  }
}
