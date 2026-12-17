import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => ({}))
  return NextResponse.json({
    disconnected: true,
    clientId: body.clientId || 'default-client',
    timestamp: new Date().toISOString(),
  })
}
