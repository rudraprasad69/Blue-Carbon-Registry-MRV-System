import { NextRequest } from 'next/server'
import { createHandler, handleGetRankings } from '@/lib/api-integration'

export const GET = createHandler(async (req: NextRequest) => {
  const { searchParams } = new URL(req.url)
  const idsParam = searchParams.get('projectIds') || searchParams.get('ids')
  const projectIds = idsParam
    ? idsParam.split(',').map((id) => id.trim()).filter(Boolean)
    : ['project-001', 'project-002', 'project-003', 'project-004', 'project-005']
  return handleGetRankings(projectIds)
})
