import { NextRequest, NextResponse } from 'next/server'
import { fetchProjectMonitoringSnapshot } from '@/lib/monitoring-route-helpers'

/**
 * GET /api/monitoring/data/[projectId]
 * Consumed directly by AdvancedMonitoringDashboard
 */
export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ projectId: string }> }
) {
  try {
    const { projectId } = await context.params
    const snapshot = await fetchProjectMonitoringSnapshot(projectId || 'project-001')
    return NextResponse.json(snapshot)
  } catch (error) {
    console.error('Monitoring data fetch error:', error)
    return NextResponse.json({ error: 'Failed to fetch monitoring data' }, { status: 500 })
  }
}
