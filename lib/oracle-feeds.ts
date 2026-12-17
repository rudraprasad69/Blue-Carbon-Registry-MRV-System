import { ethers } from "ethers"

export interface OracleFeed {
  id: string
  name: string
  provider: string
  ecosystem: string
  price: number
  lastUpdate: string
  confidence: number
  dataAge: number
  status: "healthy" | "delayed" | "error"
}

export interface PriceUpdate {
  timestamp: string
  price: number
  source: string
  chainId: number
}

export const chainlinkOracles: OracleFeed[] = [
  {
    id: "oracle-mgv",
    name: "Mangrove Credit Oracle",
    provider: "Chainlink",
    ecosystem: "mangrove",
    price: 25.8,
    lastUpdate: new Date().toISOString(),
    confidence: 99.2,
    dataAge: 5,
    status: "healthy",
  },
  {
    id: "oracle-sgr",
    name: "Seagrass Credit Oracle",
    provider: "Chainlink",
    ecosystem: "seagrass",
    price: 18.5,
    lastUpdate: new Date().toISOString(),
    confidence: 98.8,
    dataAge: 5,
    status: "healthy",
  },
  {
    id: "oracle-smr",
    name: "Salt Marsh Oracle",
    provider: "Chainlink",
    ecosystem: "saltmarsh",
    price: 22.4,
    lastUpdate: new Date().toISOString(),
    confidence: 98.5,
    dataAge: 5,
    status: "healthy",
  },
  {
    id: "oracle-klp",
    name: "Kelp Forest Oracle",
    provider: "Chainlink",
    ecosystem: "kelp",
    price: 28.8,
    lastUpdate: new Date().toISOString(),
    confidence: 99.1,
    dataAge: 5,
    status: "healthy",
  },
]

export const verifyOracleData = (feed: OracleFeed): boolean => {
  const now = new Date()
  const lastUpdateTime = new Date(feed.lastUpdate)
  const diffMinutes = (now.getTime() - lastUpdateTime.getTime()) / (1000 * 60)

  return diffMinutes < 15 && feed.confidence > 95
}

export const getOracleHealthStatus = (feeds: OracleFeed[]): { healthy: number; delayed: number; error: number } => {
  return {
    healthy: feeds.filter((f) => f.status === "healthy").length,
    delayed: feeds.filter((f) => f.status === "delayed").length,
    error: feeds.filter((f) => f.status === "error").length,
  }
}

const AGGREGATOR_V3_ABI = [
  "function latestRoundData() external view returns (uint80 roundId, int256 answer, uint256 startedAt, uint256 updatedAt, uint80 answeredInRound)",
  "function decimals() external view returns (uint8)",
]

/**
 * Environment-gated live Chainlink AggregatorV3 reader.
 * Reads on-chain Chainlink price feeds when CHAINLINK_RPC_URL + feed addresses are provided,
 * falling back seamlessly to `chainlinkOracles`.
 */
export async function fetchLiveChainlinkFeeds(rpcUrl?: string): Promise<OracleFeed[]> {
  const effectiveRpc = rpcUrl || process.env.CHAINLINK_RPC_URL
  const feedOverrides: Record<string, string | undefined> = {
    mangrove: process.env.CHAINLINK_MANGROVE_FEED,
    seagrass: process.env.CHAINLINK_SEAGRASS_FEED,
    saltmarsh: process.env.CHAINLINK_SALTMARSH_FEED,
    kelp: process.env.CHAINLINK_KELP_FEED,
  }

  if (!effectiveRpc || Object.values(feedOverrides).every((v) => !v)) {
    return chainlinkOracles
  }

  const provider = new ethers.JsonRpcProvider(effectiveRpc)
  return Promise.all(
    chainlinkOracles.map(async (fallback) => {
      const feedAddress = feedOverrides[fallback.ecosystem]
      if (!feedAddress) return fallback
      try {
        const contract = new ethers.Contract(feedAddress, AGGREGATOR_V3_ABI, provider)
        const [roundData, dec] = await Promise.all([contract.latestRoundData(), contract.decimals()])
        const rawAnswer = Number(roundData.answer)
        const price = rawAnswer / Math.pow(10, Number(dec))
        const updatedAtMs = Number(roundData.updatedAt) * 1000
        const dataAge = Math.max(0, Math.round((Date.now() - updatedAtMs) / 60000))
        return {
          ...fallback,
          price: Number(price.toFixed(2)),
          lastUpdate: new Date(updatedAtMs).toISOString(),
          dataAge,
          status: dataAge <= 15 ? ("healthy" as const) : ("delayed" as const),
        }
      } catch {
        return fallback
      }
    })
  )
}
