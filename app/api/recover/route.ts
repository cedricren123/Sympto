import { NextResponse } from 'next/server'
import { markRecovered } from '@/lib/queries'
import type { RecoverRequest } from '@/types'

export async function POST(request: Request) {
  try {
    const body = await request.json() as RecoverRequest

    if (!body.recovery_code || typeof body.recovery_code !== 'string') {
      return NextResponse.json('Missing recovery code', { status: 400 })
    }

    const found = await markRecovered(body.recovery_code)
    if (!found) {
      return NextResponse.json('Report not found', { status: 404 })
    }

    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json('Internal server error', { status: 500 })
  }
}
