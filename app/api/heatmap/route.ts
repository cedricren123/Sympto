import { NextResponse } from 'next/server'
import { getActiveReports } from '@/lib/queries'

export async function GET() {
  try {
    const features = await getActiveReports()
    return NextResponse.json({
      type: 'FeatureCollection',
      features,
    })
  } catch {
    return NextResponse.json({ type: 'FeatureCollection', features: [] }, { status: 500 })
  }
}
