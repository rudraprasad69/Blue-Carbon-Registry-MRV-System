"use client"

import { useEffect, useState } from "react"
import { RefreshCw, Clock, Radio } from "lucide-react"
import { Button } from "@/components/ui/button"

interface RefreshIndicatorProps {
  lastRefresh: string
  isRefreshing: boolean
  onRefresh: () => void
  isLive?: boolean
  dataMode?: string
}

export function RefreshIndicator({
  lastRefresh,
  isRefreshing,
  onRefresh,
  isLive = false,
  dataMode,
}: RefreshIndicatorProps) {
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  const formattedTime = mounted ? new Date(lastRefresh).toLocaleTimeString() : "Syncing..."

  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="flex items-center gap-2 text-xs text-muted-foreground font-mono">
        <Clock className="w-3.5 h-3.5" />
        <span>Live Updated: {formattedTime}</span>
      </div>
      {isLive && (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-emerald-50 text-emerald-800 border border-emerald-200">
          <Radio className="w-3 h-3 text-emerald-600" />
          <span>{dataMode === "live-external" ? "Live External Telemetry" : "Real-Time Stream"}</span>
        </span>
      )}
      <Button
        variant="outline"
        size="sm"
        onClick={onRefresh}
        disabled={isRefreshing}
        className="h-8 gap-2 bg-transparent"
      >
        <RefreshCw className={`w-3 h-3 ${isRefreshing ? "animate-spin" : ""}`} />
        {isRefreshing ? "Refreshing..." : "Refresh"}
      </Button>
    </div>
  )
}
