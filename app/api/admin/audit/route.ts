import { NextRequest } from 'next/server'
import { createHandler, handleGetAuditLogs } from '@/lib/api-integration'

export const GET = createHandler(async (req: NextRequest) => {
  const { searchParams } = new URL(req.url)
  const resourceType = searchParams.get('resourceType') || undefined
  const limitParam = searchParams.get('limit')
  const limit = limitParam ? parseInt(limitParam, 10) : 100
  return handleGetAuditLogs(resourceType, Number.isFinite(limit) ? limit : 100)
})
