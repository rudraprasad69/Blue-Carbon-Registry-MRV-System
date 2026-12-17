"use client"

import { useCallback, useEffect, useState } from "react"
import type { LivePlatformSnapshot } from "@/lib/realtime-telemetry-service"

export function useRealtimeStream() {
  const [snapshot, setSnapshot] = useState<LivePlatformSnapshot | null>(null)
  const [isConnected, setIsConnected] = useState(false)
  const [lastUpdated, setLastUpdated] = useState<string | null>(null)

  const refresh = useCallback(async () => {
    try {
      const res = await fetch("/api/realtime/snapshot", { cache: "no-store" })
      if (res.ok) {
        const data: LivePlatformSnapshot = await res.json()
        setSnapshot(data)
        setLastUpdated(data.timestamp)
      }
    } catch {
      // Non-fatal fallback
    }
  }, [])

  useEffect(() => {
    let cancelled = false
    let pollTimer: ReturnType<typeof setInterval> | null = null
    let eventSource: EventSource | null = null

    void refresh()

    if (typeof window !== "undefined" && typeof EventSource !== "undefined") {
      try {
        eventSource = new EventSource("/api/realtime/stream")
        eventSource.addEventListener("snapshot", (event) => {
          if (cancelled) return
          try {
            const parsed: LivePlatformSnapshot = JSON.parse((event as MessageEvent).data)
            setSnapshot(parsed)
            setLastUpdated(parsed.timestamp)
            setIsConnected(true)
          } catch {
            // Ignore malformed chunk
          }
        })

        eventSource.onopen = () => {
          if (!cancelled) setIsConnected(true)
        }

        eventSource.onerror = () => {
          if (cancelled) return
          setIsConnected(false)
          // Start backup polling while EventSource auto-reconnects
          if (!pollTimer) {
            pollTimer = setInterval(() => {
              void refresh()
            }, 3000)
          }
        }
      } catch {
        pollTimer = setInterval(() => {
          void refresh()
        }, 3000)
      }
    } else {
      pollTimer = setInterval(() => {
        void refresh()
      }, 3000)
    }

    return () => {
      cancelled = true
      if (eventSource) eventSource.close()
      if (pollTimer) clearInterval(pollTimer)
    }
  }, [refresh])

  return {
    snapshot,
    isConnected,
    lastUpdated,
    refresh,
  }
}
