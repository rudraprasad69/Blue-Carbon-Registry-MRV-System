import { NextRequest } from 'next/server'
import { createHandler, handleCompareProjects } from '@/lib/api-integration'

export const GET = createHandler(async (req: NextRequest) => {
  const { searchParams } = new URL(req.url)
  const baselineId = searchParams.get('baselineId') || 'project-001'
  const idsParam = searchParams.get('ids')
  const ids = idsParam
    ? idsParam.split(',').map((id) => id.trim()).filter(Boolean)
    : ['project-002', 'project-003', 'project-004']
  return handleCompareProjects(baselineId, ids)
})
