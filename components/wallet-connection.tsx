"use client"

import { useEffect, useState } from "react"
import { Wallet, ArrowLeft } from "lucide-react"
import { useAccount } from "wagmi"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { WalletBalanceDisplay } from "./wallet-balance-display"
import { GasFeeEstimator } from "./gas-fee-estimator"
import { WalletActivityFeed } from "./wallet-activity-feed"
import { NetworkStatusIndicator } from "./network-status-indicator"

interface WalletConnectionProps {
  onConnect: (address: string) => void
  onBack?: () => void
}

export function WalletConnection({ onConnect, onBack }: WalletConnectionProps) {
  const [isConnecting, setIsConnecting] = useState(false)
  const [isConnected, setIsConnected] = useState(false)

  const walletOptions = [
    {
      name: "MetaMask",
      icon: "🦊",
      id: "metamask",
    },
    {
      name: "WalletConnect",
      icon: "📱",
      id: "walletconnect",
    },
    {
      name: "Coinbase Wallet",
      icon: "⚫",
      id: "coinbase",
    },
  ]

  const { address: liveAddress, isConnected: isLiveConnected } = useAccount()

  useEffect(() => {
    if (isLiveConnected && liveAddress && !isConnected) {
      setIsConnected(true)
      onConnect(liveAddress)
    }
  }, [isLiveConnected, liveAddress, isConnected, onConnect])

  const handleConnect = (walletId: string) => {
    setIsConnecting(true)
    setTimeout(() => {
      const mockAddress = `0x${Array.from({ length: 40 }, () => Math.floor(Math.random() * 16).toString(16)).join("")}`
      onConnect(mockAddress)
      setIsConnected(true)
      setIsConnecting(false)
    }, 1000)
  }

  if (isConnected) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          {onBack && (
            <Button
              onClick={onBack}
              variant="outline"
              size="sm"
              className="flex items-center gap-2 hover:bg-muted bg-transparent"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Marketplace
            </Button>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <WalletBalanceDisplay />
          <GasFeeEstimator />
        </div>
        <NetworkStatusIndicator />
        <WalletActivityFeed />
      </div>
    )
  }

  return (
    <Card className="border-slate-200/90 bg-white/90 shadow-2xs">
      <CardContent className="p-5 sm:p-6">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h2 className="text-xl font-bold text-foreground mb-1">Connect Your Wallet</h2>
            <p className="text-sm text-muted-foreground">
              Connect your wallet to start trading verified blue carbon credits on the blockchain
            </p>
          </div>
          <div className="p-2.5 rounded-lg bg-accent/12 border border-accent/20">
            <Wallet className="w-5 h-5 text-accent" />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {walletOptions.map((wallet) => (
            <Button
              key={wallet.id}
              onClick={() => handleConnect(wallet.id)}
              disabled={isConnecting}
              variant="outline"
              className="h-20 flex flex-col items-center justify-center gap-1.5 bg-white text-foreground border-slate-200 hover:border-accent/60 hover:bg-slate-50 hover:text-foreground"
            >
              <span className="text-2xl">{wallet.icon}</span>
              <span className="text-sm font-medium text-foreground">{wallet.name}</span>
            </Button>
          ))}
        </div>

        <div className="mt-4 px-3.5 py-2.5 rounded-lg bg-slate-50/90 border border-slate-200/80">
          <p className="text-xs text-muted-foreground">
            By connecting, you agree to our Terms of Service. Your wallet will be used to sign transactions and manage
            your carbon credit portfolio.
          </p>
        </div>
      </CardContent>
    </Card>
  )
}
