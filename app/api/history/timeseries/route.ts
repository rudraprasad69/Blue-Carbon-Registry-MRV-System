import { NextRequest } from 'next/server'
import { createHandler, handleGetTimeSeries } from '@/lib/api-integration'

export const GET = createHandler(async (req: NextRequest) => {
  const { searchParams } = new URL(req.url)
  const projectId = searchParams.get('projectId') || 'project-001'
  const metric = searchParams.get('metric') || 'creditsGenerated'
  const daysParam = searchParams.get('days')
  const days = daysParam ? parseInt(daysParam, 10) : 90
  return handleGetTimeSeries(projectId, metric, Number.isFinite(days) ? days : 90)
})
