import { getDataInfrastructure } from './data-infrastructure'
import { CONTRACT_ADDRESSES } from './web3-utils'

export interface RouteMetricSample {
  route: string
  statusCode: number
  durationMs: number
  timestamp: string
}

const recentSamples: RouteMetricSample[] = []
const MAX_SAMPLES = 500

export function recordRequestMetric(route: string, statusCode: number, durationMs: number): void {
  recentSamples.push({
    route,
    statusCode,
    durationMs: Math.max(0, Math.round(durationMs * 100) / 100),
    timestamp: new Date().toISOString(),
  })
  if (recentSamples.length > MAX_SAMPLES) {
    recentSamples.splice(0, recentSamples.length - MAX_SAMPLES)
  }
}

function isDeployedAddress(addr: string | undefined): boolean {
  return Boolean(addr && addr !== '0x0000000000000000000000000000000000000000')
}

export function getObservabilityReport() {
  const infraStatus = getDataInfrastructure().getAdapterStatus()
  const geminiConfigured = Boolean(process.env.GEMINI_API_KEY)
  const liveMrvConfigured = Boolean(
    process.env.USE_LIVE_MRV === 'true' &&
      (process.env.EARTH_ENGINE_ENDPOINT || process.env.SENTINEL_HUB_TOKEN)
  )
  const chainlinkConfigured = Boolean(process.env.CHAINLINK_RPC_URL)
  const redisConfigured = Boolean(process.env.REDIS_PUBSUB_HTTP_URL)
  const walletConnectConfigured = Boolean(process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID)

  const contractsDeployed = {
    amoy: isDeployedAddress(CONTRACT_ADDRESSES.amoy.carbonCredit),
    sepolia: isDeployedAddress(CONTRACT_ADDRESSES.sepolia.carbonCredit),
    polygon: isDeployedAddress(process.env.NEXT_PUBLIC_CARBON_CREDIT_POLYGON),
    mainnet: isDeployedAddress(CONTRACT_ADDRESSES.mainnet.carbonCredit),
    localhost: isDeployedAddress(process.env.NEXT_PUBLIC_CARBON_CREDIT_LOCALHOST),
  }

  const durations = recentSamples.map((s) => s.durationMs).sort((a, b) => a - b)
  const avgMs =
    durations.length > 0
      ? Number((durations.reduce((acc, v) => acc + v, 0) / durations.length).toFixed(2))
      : 0
  const p95Ms =
    durations.length > 0
      ? durations[Math.min(durations.length - 1, Math.floor(durations.length * 0.95))]
      : 0
  const errorCount = recentSamples.filter((s) => s.statusCode >= 500).length

  return {
    status: 'healthy' as const,
    timestamp: new Date().toISOString(),
    uptimeSeconds: Math.round(process.uptime()),
    phases: {
      phase1Stabilization: {
        strictTypeScript: true,
        auditItemsResolved: ['AUD-01', 'AUD-02', 'AUD-03', 'AUD-04', 'AUD-05', 'AUD-06', 'AUD-07', 'AUD-08'],
      },
      phase2Adapters: {
        storageMode: infraStatus.mode,
        ipfs: infraStatus.ipfs,
        postgis: infraStatus.postgis,
        influxdb: infraStatus.influxdb,
        earthEngine: { configured: liveMrvConfigured },
        geminiAi: { configured: geminiConfigured },
        binaryExports: ['csv', 'json', 'pdf', 'excel'],
      },
      phase3Web3: {
        rainbowKitEnabled: true,
        walletConnectConfigured,
        contractsDeployed,
      },
      phase4Scale: {
        realtimeSse: true,
        websocketPort: 3001,
        chainlinkOracles: { configured: chainlinkConfigured },
        redisFanout: { configured: redisConfigured },
      },
    },
    sla: {
      totalSamples: recentSamples.length,
      errorCount,
      avgLatencyMs: avgMs,
      p95LatencyMs: p95Ms,
    },
  }
}
