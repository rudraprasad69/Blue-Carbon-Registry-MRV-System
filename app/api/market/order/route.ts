import { NextRequest } from 'next/server'
import { createHandler, handlePlaceOrder } from '@/lib/api-integration'

export const POST = createHandler(async (req: NextRequest) => {
  const body = await req.json()
  return handlePlaceOrder({
    type: body.type || 'buy',
    projectId: body.projectId || 'project-001',
    creditsAmount: Number(body.creditsAmount ?? body.quantity ?? 0),
    pricePerCredit: Number(body.pricePerCredit ?? body.pricePerUnit ?? 0),
  })
})
