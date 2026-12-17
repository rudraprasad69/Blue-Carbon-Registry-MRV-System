import { NextResponse } from 'next/server'
import { getLivePlatformSnapshot } from '@/lib/realtime-telemetry-service'

export const dynamic = 'force-dynamic'

export async function GET() {
  const snapshot = await getLivePlatformSnapshot()
  return NextResponse.json(snapshot, {
    headers: {
      'Cache-Control': 'no-store, max-age=0',
    },
  })
}
