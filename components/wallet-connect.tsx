"use client"

import React, { useEffect, useState } from "react"
import { ConnectButton } from "@rainbow-me/rainbowkit"
import { useAccount } from "wagmi"

export function WalletConnect() {
  const { isConnected } = useAccount()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  return (
    <div className="fixed top-4 right-4 z-50 flex items-center gap-2">
      {mounted && !isConnected && (
        <span className="px-2 py-1 rounded text-xs font-medium bg-amber-950/90 text-amber-200 border border-amber-700/70">
          Simulation Mode
        </span>
      )}
      {mounted ? (
        <ConnectButton chainStatus="icon" showBalance={false} />
      ) : (
        <button className="px-3 py-1 rounded bg-primary text-primary-foreground text-sm">
          Connect Wallet
        </button>
      )}
    </div>
  )
}
