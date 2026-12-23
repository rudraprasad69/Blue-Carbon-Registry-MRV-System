import { NextResponse } from 'next/server'
import { getObservabilityReport, recordRequestMetric } from '@/lib/observability'

export const dynamic = 'force-dynamic'

export async function GET() {
  const start = Date.now()
  const report = getObservabilityReport()
  recordRequestMetric('/api/health', 200, Date.now() - start)
  return NextResponse.json(report, {
    headers: {
      'Cache-Control': 'no-store, max-age=0',
    },
  })
}
