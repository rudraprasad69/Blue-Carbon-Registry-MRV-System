import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'

import { getMLAnalyticsEngine } from '../lib/ml-analytics-service'
import { calculateBenefitDistribution } from '../lib/smart-contract-verification'
import { getObservabilityReport, recordRequestMetric } from '../lib/observability'

import { GET as searchGET } from '../app/api/search/route'
import { POST as chatPOST } from '../app/api/chat/route'
import { POST as aiAssistantPOST } from '../app/api/ai-assistant/route'
import { GET as marketPriceGET } from '../app/api/market/price/route'
import { GET as marketMetricsGET } from '../app/api/market/metrics/route'
import { GET as priceHistoryGET } from '../app/api/market/price-history/route'
import { POST as marketOrderPOST } from '../app/api/market/order/route'
import { GET as comparisonGET } from '../app/api/comparison/route'
import { GET as rankingsGET } from '../app/api/comparison/rankings/route'
import { GET as historySeriesGET } from '../app/api/history/timeseries/route'
import { GET as historyPredGET } from '../app/api/history/prediction/route'
import { GET as historySeasonalGET } from '../app/api/history/seasonal/route'
import { GET as historyStatsGET } from '../app/api/history/statistics/route'
import { POST as mlBiomassPOST } from '../app/api/ml/biomass/route'
import { POST as mlAnomalyPOST } from '../app/api/ml/anomaly/route'
import { POST as mlHealthPOST } from '../app/api/ml/health/route'
import { GET as monitoringProjectGET } from '../app/api/monitoring/[projectId]/route'
import { POST as exportPOST } from '../app/api/export/route'
import { GET as adminMetricsGET } from '../app/api/admin/metrics/route'
import { GET as adminUsersGET, POST as adminUsersPOST } from '../app/api/admin/users/route'
import { GET as realtimeSnapshotGET } from '../app/api/realtime/snapshot/route'
import { GET as healthGET } from '../app/api/health/route'

const makeNextReq = (url: string, init?: RequestInit) =>
  Object.assign(new Request(url, init), {
    nextUrl: new URL(url),
    cookies: { get: () => undefined, getAll: () => [] },
  }) as any

test('Doc 06 MRV determinism: OLS linear regression R^2 and 65/25/10 benefit split', () => {
  const analytics = getMLAnalyticsEngine()
  const series = [10, 20, 30, 40, 50, 60].map((value, idx) => ({
    date: `2026-01-0${idx + 1}`,
    value,
  }))
  const trend = analytics.analyzeLinearTrend(series)
  assert.equal(trend.trend, 'increasing')
  assert.ok(trend.slope > 9 && trend.slope < 11)
  assert.ok(trend.rSquared > 0.99, `Expected R^2 ~1.0, got ${trend.rSquared}`)

  const split = calculateBenefitDistribution(1000)
  assert.equal(split.projectOwner, 650)
  assert.equal(split.localCommunity, 250)
  assert.equal(split.conservationFund, 100)
  assert.equal(split.projectOwner + split.localCommunity + split.conservationFund, 1000)
})

test('Doc 06 API contracts: search, AI, market, history, ML, monitoring, export, admin & health handlers', async () => {
  const rSearch = await searchGET(makeNextReq('http://localhost/api/search?q=mangrove'))
  assert.equal(rSearch.status, 200)
  const jSearch = await rSearch.json()
  assert.ok(Array.isArray(jSearch.results))

  const rChat = await chatPOST(
    makeNextReq('http://localhost/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: [{ from: 'user', text: 'What is VM0033?' }] }),
    })
  )
  assert.equal(rChat.status, 200)
  assert.ok((await rChat.json()).reply.length > 10)

  const rAi = await aiAssistantPOST(
    makeNextReq('http://localhost/api/ai-assistant', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query: 'Compare mangrove sequestration trends', sessionId: 'doc06-test' }),
    })
  )
  assert.equal(rAi.status, 200)
  assert.equal((await rAi.json()).success, true)

  const rPrice = await marketPriceGET(makeNextReq('http://localhost/api/market/price'))
  assert.equal(rPrice.status, 200)

  const rMetrics = await marketMetricsGET(makeNextReq('http://localhost/api/market/metrics'))
  assert.equal(rMetrics.status, 200)
  const jMetrics = await rMetrics.json()
  assert.ok(Number.isFinite(jMetrics.data.priceHigh))
  assert.ok(Number.isFinite(jMetrics.data.priceLow))
  assert.ok(Number.isFinite(jMetrics.data.volatility))

  const rHist = await priceHistoryGET(makeNextReq('http://localhost/api/market/price-history?days=7'))
  assert.equal(rHist.status, 200)

  const rOrderOk = await marketOrderPOST(
    makeNextReq('http://localhost/api/market/order', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: 'buy', projectId: 'project-001', quantity: 150, pricePerUnit: 25 }),
    })
  )
  assert.equal(rOrderOk.status, 200)
  assert.equal((await rOrderOk.json()).success, true)

  const rComp = await comparisonGET(
    makeNextReq('http://localhost/api/comparison?baselineId=project-001&ids=project-002,project-003')
  )
  assert.equal(rComp.status, 200)

  const rRank = await rankingsGET(
    makeNextReq('http://localhost/api/comparison/rankings?projectIds=project-001,project-002')
  )
  assert.equal(rRank.status, 200)

  for (const [fn, url] of [
    [historySeriesGET, 'http://localhost/api/history/timeseries?projectId=project-001&metric=creditsGenerated&days=30'],
    [historyPredGET, 'http://localhost/api/history/prediction?projectId=project-001&metric=creditsGenerated'],
    [historySeasonalGET, 'http://localhost/api/history/seasonal?projectId=project-001&metric=creditsGenerated'],
    [historyStatsGET, 'http://localhost/api/history/statistics?projectId=project-001&metric=creditsGenerated'],
  ] as const) {
    const res = await fn(makeNextReq(url))
    assert.equal(res.status, 200)
  }

  const rBio = await mlBiomassPOST(
    makeNextReq('http://localhost/api/ml/biomass', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ndvi: 0.72, evi: 0.56, lai: 4.4, temperature: 27, precipitation: 2100 }),
    })
  )
  assert.equal(rBio.status, 200)

  const rAnom = await mlAnomalyPOST(
    makeNextReq('http://localhost/api/ml/anomaly', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ value: 50, sensorId: 's1', sensorType: 'temperature', historicalValues: [25, 26, 25, 26] }),
    })
  )
  assert.equal(rAnom.status, 200)

  const rHealthML = await mlHealthPOST(
    makeNextReq('http://localhost/api/ml/health', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ndvi: 0.75, evi: 0.58, moisture: 68, temperature: 26 }),
    })
  )
  assert.equal(rHealthML.status, 200)

  const rMon = await monitoringProjectGET(makeNextReq('http://localhost/api/monitoring/project-001'), {
    params: Promise.resolve({ projectId: 'project-001' }),
  })
  assert.equal(rMon.status, 200)

  const rExport = await exportPOST(
    makeNextReq('http://localhost/api/export', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        format: 'pdf',
        projectId: 'project-001',
        data: {
          areaId: 'project-001',
          analysisDate: '2026-12-23',
          timestamp: '2026-12-23T00:00:00Z',
          vegetationIndices: { ndvi: 0.72, evi: 0.56, lai: 4.4, gci: 1.6, ndbi: -0.2, ndmi: 0.4 },
          biomassEstimate: { totalBiomass: 240, carbonContent: 112.8, sequestrationRate: 18.4 },
          degradationFlags: [],
          landCoverClassification: { forest: 74, grassland: 12, water: 9, urban: 2, agriculture: 3 },
          climateData: { temperature: 27, precipitation: 2100, soilMoisture: 68 },
          dataQuality: { cloudCover: 8, shadowCover: 2, noDataPercentage: 1, imageQuality: 'excellent' },
          images: [],
          recommendations: [],
          ndviTimeSeries: [],
        },
      }),
    })
  )
  assert.equal(rExport.status, 200)

  assert.equal((await adminMetricsGET(makeNextReq('http://localhost/api/admin/metrics'))).status, 200)
  assert.equal((await adminUsersGET(makeNextReq('http://localhost/api/admin/users'))).status, 200)
  const rUserCreate = await adminUsersPOST(
    makeNextReq('http://localhost/api/admin/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'qa@bluecarbon.org', name: 'QA Auditor', role: 'verifier' }),
    })
  )
  assert.equal(rUserCreate.status, 200)

  const rSnap = await realtimeSnapshotGET()
  assert.equal(rSnap.status, 200)
  const jSnap = await rSnap.json()
  assert.ok(jSnap.timestamp && jSnap.market && jSnap.monitoring)

  recordRequestMetric('/api/test', 200, 12.5)
  const rHealth = await healthGET()
  assert.equal(rHealth.status, 200)
  const jHealth = await rHealth.json()
  assert.equal(jHealth.status, 'healthy')
  assert.equal(jHealth.phases.phase1Stabilization.strictTypeScript, true)
  assert.ok(getObservabilityReport().sla.totalSamples >= 1)
})

test('Doc 06 smart contract static audit verification: AUD-01 & AUD-02 security invariants', () => {
  const repoRoot = path.resolve(process.cwd())
  const creditSol = fs.readFileSync(path.join(repoRoot, 'contracts', 'CarbonCredit.sol'), 'utf8')
  const issuerSol = fs.readFileSync(path.join(repoRoot, 'contracts', 'CarbonCreditIssuer.sol'), 'utf8')
  const marketSol = fs.readFileSync(path.join(repoRoot, 'contracts', 'CarbonMarketplace.sol'), 'utf8')

  assert.match(creditSol, /onlyOwner/)
  assert.match(creditSol, /retireCredits/)

  // AUD-02: Annual double-counting enforcement inside verifyAndIssueCredits
  assert.match(issuerSol, /hasProjectIssuedCreditsThisYear/)
  assert.match(issuerSol, /require\s*\(\s*!hasProjectIssuedCreditsThisYear\s*\(/)
  assert.match(issuerSol, /onlyAdmin/)

  // AUD-01: Active sell order price lookup, admin fee payout & reentrancy guard
  assert.match(marketSol, /nonReentrant/)
  assert.match(marketSol, /sellOrder\.pricePerCredit/)
  assert.match(marketSol, /platformFee/)
})
