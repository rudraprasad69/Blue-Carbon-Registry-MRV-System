import { NextRequest } from 'next/server'
import { createHandler, handleGetSeasonalAnalysis } from '@/lib/api-integration'

export const GET = createHandler(async (req: NextRequest) => {
  const { searchParams } = new URL(req.url)
  const projectId = searchParams.get('projectId') || 'project-001'
  const metric = searchParams.get('metric') || 'creditsGenerated'
  return handleGetSeasonalAnalysis(projectId, metric)
})
