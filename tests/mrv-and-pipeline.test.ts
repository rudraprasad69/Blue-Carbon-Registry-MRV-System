import test from 'node:test'
import assert from 'node:assert/strict'

import { analyzeSatelliteImagery } from '../lib/earth-engine-service'
import { getAdvancedMonitoringService } from '../lib/advanced-monitoring-service'
import { runCompleteVerificationPipeline } from '../lib/verification-orchestrator'
import { getHistoricalService } from '../lib/historical-analysis-service'
import { getDataInfrastructure } from '../lib/data-infrastructure'
import { getMLEngine } from '../lib/ml-models-engine'
import { getExportService } from '../lib/export-service'
import { buildBinaryPdfBytes, buildBinaryXlsxBytes } from '../lib/binary-export-encoders'

test('Satellite NDVI/EVI analysis produces valid carbon conversion (0.47 factor)', async () => {
  const analysis = await analyzeSatelliteImagery(
    { north: 21.95, south: 21.85, east: 89.2, west: 89.1 },
    '2026-01-01',
    '2026-02-01'
  )

  assert.ok(analysis.biomassEstimate.totalBiomass > 0)
  assert.ok(analysis.biomassEstimate.carbonContent > 0)
  const expectedCarbon = analysis.biomassEstimate.totalBiomass * 0.47
  assert.ok(
    Math.abs(analysis.biomassEstimate.carbonContent - expectedCarbon) < 0.05,
    `Expected carbon ~${expectedCarbon}, got ${analysis.biomassEstimate.carbonContent}`
  )
  assert.ok(analysis.vegetationIndices.ndvi >= -1 && analysis.vegetationIndices.ndvi <= 1)
})

test('AdvancedMonitoringService applies 40/30/30 LiDAR-NDVI-SAR biome fusion and 0.47 carbon factor', () => {
  const adv = getAdvancedMonitoringService()
  const lidarPoints = [
    { x: 0, y: 0, z: 12 },
    { x: 1, y: 0, z: 14 },
    { x: 0, y: 1, z: 16 },
    { x: 1, y: 1, z: 18 },
    { x: 2, y: 2, z: 15 },
  ]

  const tropical = adv.calculateBiomass(0.75, 0.25, { lidarData: lidarPoints, forestType: 'tropical' })
  const temperate = adv.calculateBiomass(0.75, 0.25, { lidarData: lidarPoints, forestType: 'temperate' })
  const boreal = adv.calculateBiomass(0.75, 0.25, { lidarData: lidarPoints, forestType: 'boreal' })

  assert.ok(tropical.carbonSequestered > temperate.carbonSequestered)
  assert.ok(temperate.carbonSequestered > boreal.carbonSequestered)
  // Biome multipliers are 1.2 (tropical), 0.9 (temperate), 0.6 (boreal) => 2:1 tropical:boreal ratio
  assert.ok(Math.abs(tropical.carbonSequestered / boreal.carbonSequestered - 2.0) < 0.05)
})

test('6-phase runCompleteVerificationPipeline populates validation phase and readiness gate', async () => {
  const result = await runCompleteVerificationPipeline('sundarbans-test-001', {
    location: { latitude: 21.9, longitude: 89.15 },
    daysOfData: 14,
  })

  assert.equal(result.projectId, 'sundarbans-test-001')
  assert.ok(result.phases.satelliteAnalysis, 'satelliteAnalysis phase should populate')
  assert.ok(result.phases.sensorAggregation, 'sensorAggregation phase should populate')
  assert.ok(Array.isArray(result.phases.anomalyDetection), 'anomalyDetection phase should populate')
  assert.ok(result.phases.validation, 'validation phase should populate')
  assert.ok(result.phases.dataAggregation, 'dataAggregation phase should populate')
  assert.ok(typeof result.status === 'string')

  const readiness = result.phases.dataAggregation?.readinessForVerification
  assert.ok(readiness)
  if (readiness.readinessScore >= 80 && readiness.blockers.length === 0) {
    assert.equal(readiness.readyForVerification, true)
  } else {
    assert.equal(readiness.readyForVerification, false)
  }
})

test('HistoricalAnalysisService.purgeOldData prunes only entries older than cutoff', () => {
  const historical = getHistoricalService()
  const projectId = 'purge-test-project'
  const now = Date.now()

  historical.addDataPoint({
    timestamp: new Date(now - 400 * 24 * 60 * 60 * 1000),
    value: 42,
    projectId,
    metric: 'carbon_sequestered',
    unit: 'tCO2e',
  })
  historical.addDataPoint({
    timestamp: new Date(now - 5 * 24 * 60 * 60 * 1000),
    value: 88,
    projectId,
    metric: 'carbon_sequestered',
    unit: 'tCO2e',
  })

  const purgedCount = historical.purgeOldData(projectId, 180)
  assert.ok(purgedCount >= 1)

  const recent = historical.getTimeSeriesLastDays(projectId, 'carbon_sequestered', 30)
  assert.ok(recent.dataPoints.some((pt) => pt.value === 88))
  assert.ok(!recent.dataPoints.some((pt) => pt.value === 42))
})

test('DataInfrastructure PostGISService computes Haversine proximity and ray-casting boundary containment', () => {
  const infra = getDataInfrastructure()
  const postgis = infra.getPostGIS()

  const boundary = [
    { latitude: 21.8, longitude: 89.0 },
    { latitude: 21.8, longitude: 89.3 },
    { latitude: 22.0, longitude: 89.3 },
    { latitude: 22.0, longitude: 89.0 },
  ]

  postgis.registerProjectLocation(
    'geo-mangrove-1',
    { latitude: 21.9, longitude: 89.15 },
    250,
    boundary,
    'Sundarbans Sector A',
    'mangrove'
  )

  const nearby = postgis.queryByProximity({ latitude: 21.91, longitude: 89.16 }, 5)
  assert.ok(nearby.some((p) => p.projectId === 'geo-mangrove-1'))

  const inside = postgis.queryByBoundary(boundary)
  assert.ok(inside.some((p) => p.projectId === 'geo-mangrove-1'))

  const outsideBox = [
    { latitude: 10.0, longitude: 70.0 },
    { latitude: 10.0, longitude: 70.5 },
    { latitude: 10.5, longitude: 70.5 },
    { latitude: 10.5, longitude: 70.0 },
  ]
  const outside = postgis.queryByBoundary(outsideBox)
  assert.ok(!outside.some((p) => p.projectId === 'geo-mangrove-1'))
})

test('MLModelsEngine supports ARIMA, PROPHET, LSTM predictions and route facade methods', async () => {
  const ml = getMLEngine()
  const now = Date.now()
  const series = [100, 104, 108, 113, 117, 122, 127, 131].map((value, idx) => ({
    value,
    timestamp: now - (8 - idx) * 24 * 60 * 60 * 1000,
  }))

  for (const modelType of ['ARIMA', 'PROPHET', 'LSTM'] as const) {
    const out = await ml.predict({
      dataPoints: series,
      forecastHorizon: 7,
      modelType,
    })
    assert.equal(out.modelType, modelType)
    assert.equal(out.forecast.length, 7)
  }

  const biomass = await ml.predictBiomass({
    ndvi: 0.78,
    evi: 0.65,
    lai: 3.8,
    soilMoisture: 65,
    temperature: 27,
    precipitation: 1850,
    slope: 2,
    elevation: 5,
  })
  assert.ok(biomass.biomassPerHectare > 0)
  assert.ok(biomass.carbonSequestered > 0)

  const anomaly = await ml.detectAnomaly({
    value: 999,
    sensorId: 'sensor-01',
    sensorType: 'temperature',
    historicalValues: [20, 21, 19, 22, 20, 21],
  })
  assert.equal(anomaly.isAnomaly, true)

  const health = await ml.assessVegetationHealth({
    ndvi: 0.82,
    evi: 0.7,
    moisture: 60,
    temperature: 26,
  })
  assert.ok(health.healthIndex >= 70)

  const meta = ml.getModelMetadata('biomassPrediction')
  assert.ok(meta && typeof meta === 'object')
})

test('ExportService and binary encoders emit valid %PDF-1.4 and OOXML XLSX ZIP headers', async () => {
  const pdfBytes = buildBinaryPdfBytes('Blue Carbon Test Certificate', [
    'Project: Sundarbans Blue Carbon',
    'Credits: 1200 tCO2e',
  ])
  assert.equal(Buffer.from(pdfBytes.slice(0, 8)).toString('ascii'), '%PDF-1.4')

  const xlsxBytes = buildBinaryXlsxBytes([
    {
      name: 'Summary',
      data: [
        ['Project', 'Carbon (tCO2e)'],
        ['Sundarbans', 1200],
      ],
    },
  ])
  assert.equal(xlsxBytes[0], 0x50)
  assert.equal(xlsxBytes[1], 0x4b)
  assert.equal(xlsxBytes[2], 0x03)
  assert.equal(xlsxBytes[3], 0x04)

  const analysis = await analyzeSatelliteImagery(
    { north: 21.95, south: 21.85, east: 89.2, west: 89.1 },
    '2026-01-01',
    '2026-02-01'
  )
  const exporter = getExportService()

  const pdfExport = await exporter.exportToPDF(analysis, {
    format: 'pdf',
    includeCharts: true,
    includeRecommendations: true,
    includeSatelliteImages: false,
    projectId: 'project-001',
    projectName: 'Sundarbans Blue Carbon',
  })
  assert.equal(pdfExport.success, true)
  assert.ok(pdfExport.downloadUrl?.startsWith('data:application/pdf;base64,'))
  const decodedPdfHeader = Buffer.from(
    pdfExport.downloadUrl!.replace('data:application/pdf;base64,', ''),
    'base64'
  )
    .subarray(0, 8)
    .toString('ascii')
  assert.equal(decodedPdfHeader, '%PDF-1.4')

  const xlsxExport = await exporter.exportToExcel(analysis, {
    format: 'excel',
    includeCharts: true,
    includeRecommendations: true,
    includeSatelliteImages: false,
    projectId: 'project-001',
    projectName: 'Sundarbans Blue Carbon',
  })
  assert.equal(xlsxExport.success, true)
  assert.ok(
    xlsxExport.downloadUrl?.startsWith(
      'data:application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;base64,'
    )
  )
  const decodedXlsx = Buffer.from(
    xlsxExport.downloadUrl!.replace(
      'data:application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;base64,',
      ''
    ),
    'base64'
  )
  assert.equal(decodedXlsx[0], 0x50)
  assert.equal(decodedXlsx[1], 0x4b)
})
