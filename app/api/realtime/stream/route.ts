import { getLivePlatformSnapshot } from '@/lib/realtime-telemetry-service'

export const dynamic = 'force-dynamic'

export async function GET(request: Request) {
  const encoder = new TextEncoder()

  const stream = new ReadableStream({
    async start(controller) {
      let closed = false

      const sendSnapshot = async () => {
        if (closed) return
        try {
          const snapshot = await getLivePlatformSnapshot()
          const payload = `event: snapshot\ndata: ${JSON.stringify(snapshot)}\n\n`
          controller.enqueue(encoder.encode(payload))
        } catch (err) {
          if (!closed) {
            const errPayload = `event: error\ndata: ${JSON.stringify({ message: String(err) })}\n\n`
            controller.enqueue(encoder.encode(errPayload))
          }
        }
      }

      await sendSnapshot()
      const intervalId = setInterval(() => {
        void sendSnapshot()
      }, 2000)

      request.signal.addEventListener('abort', () => {
        closed = true
        clearInterval(intervalId)
        try {
          controller.close()
        } catch {
          // Stream already closed
        }
      })
    },
  })

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
    },
  })
}
