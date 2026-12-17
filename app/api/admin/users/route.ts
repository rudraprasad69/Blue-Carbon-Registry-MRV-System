import { NextRequest } from 'next/server'
import { createHandler, handleGetUsers, handleCreateUser } from '@/lib/api-integration'

export const GET = createHandler(async () => {
  return handleGetUsers()
})

export const POST = createHandler(async (req: NextRequest) => {
  const body = await req.json()
  return handleCreateUser(body)
})
