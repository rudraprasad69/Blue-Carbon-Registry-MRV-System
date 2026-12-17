import { NextRequest, NextResponse } from 'next/server'
import { fetchProjectMonitoringSnapshot, runMonitoringAction } from '@/lib/monitoring-route-helpers'

/**
 * GET /api/monitoring?projectId=project-001
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const projectId = searchParams.get('projectId') || 'project-001'
    const mode = searchParams.get('mode')

    if (mode === 'report' || mode === 'detect-anomalies') {
      const actionResult = await runMonitoringAction(mode, {
        projectId,
        period: searchParams.get('period') || 'monthly',
      })
      return NextResponse.json(actionResult)
    }

    const snapshot = await fetchProjectMonitoringSnapshot(projectId)
    return NextResponse.json(snapshot)
  } catch (error) {
    console.error('Monitoring data fetch error:', error)
    return NextResponse.json({ error: 'Failed to fetch monitoring data' }, { status: 500 })
  }
}

/**
 * POST /api/monitoring
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const action = body.action || 'report'
    const result = await runMonitoringAction(action, body)
    return NextResponse.json(result)
  } catch (error) {
    console.error('Monitoring action error:', error)
    return NextResponse.json({ error: 'Failed to process monitoring action' }, { status: 500 })
  }
}
