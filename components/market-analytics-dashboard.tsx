'use client'

import React, { useState, useEffect } from 'react'
import { getCarbonMarketService, type CreditPrice, type MarketMetrics } from '@/lib/carbon-market-service'
import { useRealtimeStream } from '@/hooks/useRealtimeStream'

interface MarketAnalyticsDashboardProps {
  refreshInterval?: number
  showPriceHistory?: boolean
  showVolume?: boolean
}

export function MarketAnalyticsDashboard({
  refreshInterval = 60000,
  showPriceHistory = true,
  showVolume = true,
}: MarketAnalyticsDashboardProps) {
  const { snapshot } = useRealtimeStream()
  const [metrics, setMetrics] = useState<MarketMetrics | null>(null)
  const [priceHistory, setPriceHistory] = useState<CreditPrice[]>([])
  const [currentPrice, setCurrentPrice] = useState<CreditPrice | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadMarketData()
    const interval = setInterval(loadMarketData, refreshInterval)
    return () => clearInterval(interval)
  }, [refreshInterval])

  function loadMarketData() {
    const marketService = getCarbonMarketService()
    setMetrics(marketService.getMarketMetrics())
    setCurrentPrice(marketService.getCurrentPrice())
    setPriceHistory(marketService.getPriceHistory(30))
    setLoading(false)
  }

  if (loading || !metrics || !currentPrice) {
    return (
      <div className="flex items-center justify-center p-8">
        <p className="text-slate-400 text-sm">Loading market data...</p>
      </div>
    )
  }

  const liveUSD = snapshot?.market?.priceUSD ?? currentPrice.priceUSD
  const liveHigh = Number.isFinite(metrics.priceHigh) ? Math.max(metrics.priceHigh, liveUSD) : liveUSD
  const liveLow = Number.isFinite(metrics.priceLow) ? Math.min(metrics.priceLow, liveUSD) : liveUSD
  const priceRange = liveHigh - liveLow
  const rangePct = priceRange > 0 ? Math.min(100, Math.max(8, ((liveUSD - liveLow) / priceRange) * 100)) : 50
  const liveVolatility = snapshot?.market?.volatility ?? (Number.isFinite(metrics.volatility) ? metrics.volatility : 1.8)
  const liveBuyVol = snapshot?.market?.buyVolume ?? metrics.buyVolume
  const liveSellVol = snapshot?.market?.sellVolume ?? metrics.sellVolume
  const liveOrders = snapshot?.market?.activeOrders ?? metrics.activeOrders
  const liveTotalVal = snapshot?.market?.totalVolume ?? metrics.totalValue
  const liveTime = snapshot?.timestamp ?? metrics.timestamp

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-slate-900/90 rounded-xl border border-slate-700/80 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h2 className="text-xl font-bold text-white">Carbon Market Analytics</h2>
          <p className="text-emerald-300/80 text-sm">Real-time market data and trading insights</p>
        </div>
        <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono bg-emerald-950/80 text-emerald-300 border border-emerald-700/50 w-fit">
          Live Feed
        </span>
      </div>

      {/* Price Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Current Price */}
        <div className="bg-slate-900/90 border border-slate-700/80 rounded-xl p-5">
          <p className="text-slate-400 text-xs uppercase tracking-wider mb-2">Current Price</p>
          <div className="flex items-baseline gap-2">
            <p className="text-3xl font-bold font-mono text-emerald-400">${liveUSD.toFixed(2)}</p>
            <p className="text-xs text-slate-400">USD</p>
          </div>
          <p className="text-xs font-mono text-slate-400 mt-2">
            {new Date(liveTime).toLocaleTimeString()}
          </p>
        </div>

        {/* Price High */}
        <div className="bg-slate-900/90 border border-slate-700/80 rounded-xl p-5">
          <p className="text-slate-400 text-xs uppercase tracking-wider mb-2">24h High</p>
          <p className="text-3xl font-bold font-mono text-emerald-400">${liveHigh.toFixed(2)}</p>
          <div className="mt-3 bg-slate-800 rounded h-1.5 overflow-hidden">
            <div className="bg-emerald-500 h-1.5 rounded" style={{ width: `${rangePct}%` }} />
          </div>
        </div>

        {/* Price Low */}
        <div className="bg-slate-900/90 border border-slate-700/80 rounded-xl p-5">
          <p className="text-slate-400 text-xs uppercase tracking-wider mb-2">24h Low</p>
          <p className="text-3xl font-bold font-mono text-rose-400">${liveLow.toFixed(2)}</p>
          <p className="text-xs font-mono text-slate-400 mt-3">
            Spread: ${priceRange.toFixed(2)}
          </p>
        </div>

        {/* Volatility */}
        <div className="bg-slate-900/90 border border-slate-700/80 rounded-xl p-5">
          <p className="text-slate-400 text-xs uppercase tracking-wider mb-2">Volatility</p>
          <p className="text-3xl font-bold font-mono text-amber-400">{liveVolatility.toFixed(2)}%</p>
          <div className="mt-3 flex items-center gap-2">
            <span className={`w-2 h-2 rounded-full ${liveVolatility > 3 ? 'bg-rose-500' : 'bg-emerald-500'}`} />
            <p className="text-xs text-slate-400">
              {liveVolatility > 3 ? 'Elevated volatility' : 'Stable market range'}
            </p>
          </div>
        </div>
      </div>

      {/* Volume & Orders */}
      {showVolume && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {/* Buy Volume */}
          <div className="bg-slate-900/90 border border-slate-700/80 rounded-xl p-5">
            <p className="text-slate-400 text-xs uppercase tracking-wider mb-2">Buy Volume (24h)</p>
            <p className="text-2xl font-bold font-mono text-emerald-400">{liveBuyVol.toLocaleString()}</p>
            <p className="text-xs text-slate-400 mt-1.5">Credits purchased</p>
          </div>

          {/* Sell Volume */}
          <div className="bg-slate-900/90 border border-slate-700/80 rounded-xl p-5">
            <p className="text-slate-400 text-xs uppercase tracking-wider mb-2">Sell Volume (24h)</p>
            <p className="text-2xl font-bold font-mono text-rose-400">{liveSellVol.toLocaleString()}</p>
            <p className="text-xs text-slate-400 mt-1.5">Credits sold</p>
          </div>

          {/* Active Orders */}
          <div className="bg-slate-900/90 border border-slate-700/80 rounded-xl p-5">
            <p className="text-slate-400 text-xs uppercase tracking-wider mb-2">Active Orders</p>
            <p className="text-2xl font-bold font-mono text-sky-400">{liveOrders}</p>
            <p className="text-xs text-slate-400 mt-1.5">Open market orders</p>
          </div>
        </div>
      )}

      {/* Total Value & Status */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-slate-900/90 border border-slate-700/80 rounded-xl p-5 flex flex-col justify-between">
          <div>
            <p className="text-slate-400 text-xs uppercase tracking-wider mb-2">Total Market Value (24h)</p>
            <p className="text-3xl font-bold font-mono text-emerald-400">
              ${liveTotalVal.toLocaleString('en-US', { maximumFractionDigits: 0 })}
            </p>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-800">
            <p className="text-xs font-mono text-slate-400">
              {(liveBuyVol + liveSellVol).toLocaleString()} credits traded across 4 pools
            </p>
          </div>
        </div>

        <div className="bg-slate-900/90 border border-slate-700/80 rounded-xl p-5">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-300 mb-3">Market Status</h3>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div>
              <p className="text-slate-400 text-xs">Status</p>
              <p className="text-emerald-400 font-semibold">Active</p>
            </div>
            <div>
              <p className="text-slate-400 text-xs">Last Update</p>
              <p className="text-white font-mono">{new Date(liveTime).toLocaleTimeString()}</p>
            </div>
            <div>
              <p className="text-slate-400 text-xs">Buy/Sell Ratio</p>
              <p className="text-white font-mono">
                {liveSellVol > 0 ? (liveBuyVol / liveSellVol).toFixed(2) : '1.00'}x
              </p>
            </div>
            <div>
              <p className="text-slate-400 text-xs">Average Price</p>
              <p className="text-white font-mono">${metrics.averagePrice.toFixed(2)}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Price History Chart */}
      {showPriceHistory && priceHistory.length > 0 && (
        <div className="bg-slate-900 border border-slate-700 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-white mb-4">30-Day Price Trend</h3>

          {/* Simple bar chart representation */}
          <div className="flex items-end justify-between gap-1 h-32">
            {priceHistory.map((price, idx) => {
              const minPrice = Math.min(...priceHistory.map((p) => p.priceUSD))
              const maxPrice = Math.max(...priceHistory.map((p) => p.priceUSD))
              const range = maxPrice - minPrice
              const height = range === 0 ? 50 : ((price.priceUSD - minPrice) / range) * 100

              return (
                <div
                  key={idx}
                  className="flex-1 bg-blue-600/50 hover:bg-blue-600 rounded-t transition-colors group relative"
                  style={{ height: `${Math.max(height, 10)}%` }}
                >
                  <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 bg-slate-800 px-2 py-1 rounded text-xs text-slate-200 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                    ${price.priceUSD.toFixed(2)}
                  </div>
                </div>
              )
            })}
          </div>

          <div className="flex justify-between mt-4 text-xs text-slate-500">
            <span>30 days ago</span>
            <span>Today</span>
          </div>

          {/* Price range info */}
          <div className="grid grid-cols-3 gap-2 sm:gap-4 mt-6 pt-6 border-t border-slate-700">
            <div>
              <p className="text-slate-400 text-xs mb-1">Min</p>
              <p className="text-white font-semibold">
                ${Math.min(...priceHistory.map((p) => p.priceUSD)).toFixed(2)}
              </p>
            </div>
            <div>
              <p className="text-slate-400 text-xs mb-1">Avg</p>
              <p className="text-white font-semibold">
                $
                {(
                  priceHistory.reduce((sum, p) => sum + p.priceUSD, 0) / priceHistory.length
                ).toFixed(2)}
              </p>
            </div>
            <div>
              <p className="text-slate-400 text-xs mb-1">Max</p>
              <p className="text-white font-semibold">
                ${Math.max(...priceHistory.map((p) => p.priceUSD)).toFixed(2)}
              </p>
            </div>
          </div>
        </div>
      )}

    </div>
  )
}
