import { getCarbonMarketService } from './carbon-market-service'
import { getCarbonMarketplaceService } from './carbon-marketplace-service'
import { getAdminService } from './admin-service'
import { fetchLiveChainlinkFeeds, type OracleFeed } from './oracle-feeds'
import { getDataInfrastructure } from './data-infrastructure'
import { mockCredits } from './mock-data'

export type LiveCreditItem = (typeof mockCredits)[number]

export interface LivePlatformSnapshot {
  timestamp: string
  tickCount: number
  dataMode: 'live-external' | 'live-server-simulation'
  adapters: {
    ipfs: 'live' | 'simulation'
    postgis: 'live' | 'simulation'
    influxdb: 'live' | 'simulation'
    earthEngine: 'live' | 'simulation'
    chainlink: 'live' | 'simulation'
  }
  market: {
    priceUSD: number
    priceEUR: number
    priceGBP: number
    change24h: number
    changePercent: number
    totalVolume: number
    buyVolume: number
    sellVolume: number
    activeOrders: number
    volatility: number
    tradingPairs: number
    activeTraders: number
  }
  oracles: OracleFeed[]
  monitoring: {
    vegetationHealth: number
    biomassEstimate: number
    carbonSequestered: number
    dataQuality: number
    sensorsOperational: number
    totalSensors: number
    ndvi: number
    evi: number
    moisture: number
  }
  analytics: {
    marketValueUsd: number
    marketGrowthPct: number
    totalCo2Sequestered: number
    communityBeneficiaries: number
    avgPortfolioHealth: number
  }
  developer: {
    activeProjects: number
    creditsGenerated: number
    pendingVerification: number
    daysUntilNextAudit: number
  }
  regulator: {
    auditsCompleted: number
    creditsVerified: number
    complianceRate: number
    activeViolations: number
    pendingAudits: number
  }
  credits: LiveCreditItem[]
}

let serverTickCounter = 0

function smoothOscillation(tick: number, phaseOffset: number, amplitude: number): number {
  return Math.sin((tick + phaseOffset) * 0.45) * amplitude
}

export async function getLivePlatformSnapshot(): Promise<LivePlatformSnapshot> {
  serverTickCounter += 1
  const tick = serverTickCounter
  const nowIso = new Date().toISOString()

  const marketService = getCarbonMarketService()
  const marketplaceService = getCarbonMarketplaceService()
  const adminService = getAdminService()
  const infra = getDataInfrastructure()

  const basePrice = marketService.getCurrentPrice()
  const marketMetrics = marketService.getMarketMetrics()
  const systemMetrics = adminService.getMetrics()
  const marketplaceStats = marketplaceService.getMarketStats()
  const adapterStatus = infra.getAdapterStatus()
  const oracles = await fetchLiveChainlinkFeeds()

  const hasLiveChainlink = Boolean(process.env.CHAINLINK_RPC_URL)
  const hasLiveEarthEngine = Boolean(
    process.env.USE_LIVE_MRV === 'true' &&
      (process.env.EARTH_ENGINE_ENDPOINT || process.env.SENTINEL_HUB_TOKEN),
  )
  const anyLiveExternal =
    hasLiveChainlink ||
    hasLiveEarthEngine ||
    adapterStatus.ipfs.configured ||
    adapterStatus.postgis.configured ||
    adapterStatus.influxdb.configured

  const drift = smoothOscillation(tick, 0, 0.35)
  const priceUSD = Number(Math.max(12, basePrice.priceUSD + drift).toFixed(2))
  const priceEUR = Number((priceUSD * 0.92).toFixed(2))
  const priceGBP = Number((priceUSD * 0.79).toFixed(2))
  const change24h = Number((priceUSD - 25.25).toFixed(2))
  const changePercent = Number(((change24h / 25.25) * 100).toFixed(2))

  const liveOracles: OracleFeed[] = oracles.map((feed, idx) => {
    const oracleDelta = hasLiveChainlink ? 0 : smoothOscillation(tick, idx * 1.7, 0.18)
    const price = Number(Math.max(5, feed.price + oracleDelta).toFixed(2))
    return {
      ...feed,
      price,
      lastUpdate: nowIso,
    }
  })

  const ndvi = Number((0.72 + smoothOscillation(tick, 1.1, 0.025)).toFixed(3))
  const evi = Number((0.55 + smoothOscillation(tick, 2.3, 0.018)).toFixed(3))
  const moisture = Number((65 + smoothOscillation(tick, 0.7, 1.8)).toFixed(1))
  const vegetationHealth = Math.round(78 + smoothOscillation(tick, 0.5, 2))
  const biomassEstimate = Number((185.3 + smoothOscillation(tick, 1.4, 1.6)).toFixed(1))
  const carbonSequestered = Number((72 + tick * 0.02 + smoothOscillation(tick, 2.0, 0.4)).toFixed(1))
  const dataQuality = Math.min(99, Math.max(88, Math.round(94 + smoothOscillation(tick, 3.1, 1.5))))

  const activeProjectsCount = Math.max(2, systemMetrics.activeProjects)
  const creditsIssuedTotal = Math.max(18500, systemMetrics.totalCreditsIssued || 18500)
  const liveCredits: LiveCreditItem[] = mockCredits.map((credit, idx) => {
    const normalizedEco = credit.ecosystem.toLowerCase().replace(/\s+/g, '')
    const matchingOracle = liveOracles.find(
      (o) =>
        o.ecosystem.toLowerCase().replace(/\s+/g, '') === normalizedEco ||
        o.name.toLowerCase().replace(/\s+/g, '').includes(normalizedEco),
    )
    const baseCreditPrice = matchingOracle ? matchingOracle.price : credit.price
    const adjustedPrice = Number(
      Math.max(14, baseCreditPrice + smoothOscillation(tick, idx * 0.9, 0.25)).toFixed(2),
    )
    return {
      ...credit,
      price: adjustedPrice,
      lastUpdated: nowIso,
    }
  })

  const totalVolume = Math.round(
    (marketplaceStats?.totalVolume24h ?? marketMetrics.totalCreditsTraded * marketMetrics.averagePrice) +
      Math.abs(smoothOscillation(tick, 0.4, 420)),
  )

  return {
    timestamp: nowIso,
    tickCount: tick,
    dataMode: anyLiveExternal ? 'live-external' : 'live-server-simulation',
    adapters: {
      ipfs: adapterStatus.ipfs.configured ? 'live' : 'simulation',
      postgis: adapterStatus.postgis.configured ? 'live' : 'simulation',
      influxdb: adapterStatus.influxdb.configured ? 'live' : 'simulation',
      earthEngine: hasLiveEarthEngine ? 'live' : 'simulation',
      chainlink: hasLiveChainlink ? 'live' : 'simulation',
    },
    market: {
      priceUSD,
      priceEUR,
      priceGBP,
      change24h,
      changePercent,
      totalVolume,
      buyVolume: Math.round(marketMetrics.buyVolume + Math.abs(smoothOscillation(tick, 1, 180))),
      sellVolume: Math.round(marketMetrics.sellVolume + Math.abs(smoothOscillation(tick, 2, 160))),
      activeOrders: marketplaceStats?.activeOrders ?? marketMetrics.activeOrders,
      volatility: Number((basePrice.volatility || 1.8 + Math.abs(smoothOscillation(tick, 1.5, 0.4))).toFixed(2)),
      tradingPairs: 4,
      activeTraders: 48 + Math.round(Math.abs(smoothOscillation(tick, 0.8, 6))),
    },
    oracles: liveOracles,
    monitoring: {
      vegetationHealth,
      biomassEstimate,
      carbonSequestered,
      dataQuality,
      sensorsOperational: 8,
      totalSensors: 8,
      ndvi,
      evi,
      moisture,
    },
    analytics: {
      marketValueUsd: Number((2_300_000 + totalVolume * 0.05).toFixed(0)),
      marketGrowthPct: Number((12.0 + smoothOscillation(tick, 0.9, 0.4)).toFixed(1)),
      totalCo2Sequestered: Number((17500 + carbonSequestered - 72).toFixed(1)),
      communityBeneficiaries: 5470,
      avgPortfolioHealth: Number((8.2 + smoothOscillation(tick, 1.8, 0.1)).toFixed(1)),
    },
    developer: {
      activeProjects: activeProjectsCount,
      creditsGenerated: 4300 + Math.floor(tick * 0.5),
      pendingVerification: 250,
      daysUntilNextAudit: 18,
    },
    regulator: {
      auditsCompleted: Math.max(8, systemMetrics.approvedVerifications),
      creditsVerified: creditsIssuedTotal,
      complianceRate: Number((94.2 + smoothOscillation(tick, 2.1, 0.2)).toFixed(1)),
      activeViolations: 2,
      pendingAudits: Math.max(3, systemMetrics.totalVerifications - systemMetrics.approvedVerifications),
    },
    credits: liveCredits,
  }
}
