import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => ({}))
  return NextResponse.json({
    connected: true,
    clientId: body.clientId || `mqtt-client-${Date.now()}`,
    mode: 'local-relay-simulation',
    timestamp: new Date().toISOString(),
  })
}
