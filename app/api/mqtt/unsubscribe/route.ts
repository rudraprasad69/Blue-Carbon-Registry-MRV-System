import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => ({}))
  return NextResponse.json({
    unsubscribed: true,
    topic: body.topic || 'sensors/+/data',
    clientId: body.clientId || 'default-client',
    timestamp: new Date().toISOString(),
  })
}
