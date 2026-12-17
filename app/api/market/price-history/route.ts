import { NextRequest } from 'next/server'
import { createHandler, handleGetPriceHistory } from '@/lib/api-integration'

export const GET = createHandler(async (req: NextRequest) => {
  const { searchParams } = new URL(req.url)
  const daysParam = searchParams.get('days')
  const days = daysParam ? parseInt(daysParam, 10) : 30
  return handleGetPriceHistory(Number.isFinite(days) ? days : 30)
})
