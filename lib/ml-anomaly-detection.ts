/**
 * ML Anomaly Detection Service
 *
 * Provides statistical (Z-score), distance-based (Isolation Forest proxy),
 * moving-average trend, and seasonal anomaly detection plus multi-source
 * cross-validation for MRV time-series data.
 */

export interface AnomalyDetectionInput {
  dataPoints: { value: number; timestamp: number }[]
  sensitivity?: 'low' | 'medium' | 'high'
}

export interface Anomaly {
  timestamp: number
  value: number
  severity: number // Normalized 0..1 score
  reason: string
}

export interface AnomalyDetectionOutput {
  anomalies: Anomaly[]
  modelType: 'IsolationForest' | 'StandardDeviation'
  executionTime: number
}

export interface TimeSeriesData {
  timestamp: string
  value: number
  source?: 'satellite' | 'sensor' | 'field' | string
}

export interface AnomalyDetectionModel {
  type: 'z_score' | 'isolation_forest' | 'trend' | 'seasonal'
  sensitivity: 'low' | 'medium' | 'high'
  windowSize?: number
  threshold?: number
}

export interface DetectedAnomaly {
  timestamp: string
  value: number
  severity: 'high' | 'medium' | 'low'
  type: string
  explanation: string
  confidence: number
  source?: string
  score?: number
}

export interface ModelPrediction {
  modelType: AnomalyDetectionModel['type']
  anomalies: DetectedAnomaly[]
  confidence: number
  thresholdUsed: number
}

function sensitivityMultiplier(sensitivity: 'low' | 'medium' | 'high' = 'medium'): number {
  switch (sensitivity) {
    case 'low':
      return 4.0
    case 'high':
      return 2.0
    case 'medium':
    default:
      return 3.0
  }
}

function classifySeverity(score: number): 'high' | 'medium' | 'low' {
  if (score >= 0.75) return 'high'
  if (score >= 0.4) return 'medium'
  return 'low'
}

export function zScoreAnomalyDetection(
  series: TimeSeriesData[],
  options: Partial<AnomalyDetectionModel> = {}
): DetectedAnomaly[] {
  if (series.length < 4) return []
  const values = series.map((d) => d.value)
  const mean = values.reduce((a, b) => a + b, 0) / values.length
  const variance = values.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / values.length
  const stdDev = Math.sqrt(variance) || 1e-6
  const threshold = options.threshold ?? sensitivityMultiplier(options.sensitivity)

  const anomalies: DetectedAnomaly[] = []
  for (const point of series) {
    const z = Math.abs(point.value - mean) / stdDev
    if (z > threshold) {
      const normalized = Math.min(1, (z - threshold) / 3 + 0.35)
      anomalies.push({
        timestamp: point.timestamp,
        value: point.value,
        severity: classifySeverity(normalized),
        type: 'z_score_outlier',
        explanation: `Reading ${point.value.toFixed(3)} deviates ${z.toFixed(2)}σ from mean ${mean.toFixed(3)} (threshold ${threshold.toFixed(1)}σ).`,
        confidence: Math.round(Math.min(99, 70 + normalized * 28)),
        source: point.source,
        score: Number(normalized.toFixed(3)),
      })
    }
  }
  return anomalies
}

export function isolationForestDetection(
  series: TimeSeriesData[],
  options: Partial<AnomalyDetectionModel> = {}
): DetectedAnomaly[] {
  if (series.length < 5) return []
  const values = series.map((d) => d.value)
  const distances = values.map((val, idx) => {
    let sumDist = 0
    for (let j = 0; j < values.length; j++) {
      if (j !== idx) sumDist += Math.abs(val - values[j])
    }
    return sumDist / Math.max(1, values.length - 1)
  })
  const avgDist = distances.reduce((a, b) => a + b, 0) / distances.length || 1e-6
  const sensitivityCut = options.sensitivity === 'high' ? 1.5 : options.sensitivity === 'low' ? 2.4 : 1.9

  const anomalies: DetectedAnomaly[] = []
  series.forEach((point, idx) => {
    const ratio = distances[idx] / avgDist
    if (ratio > sensitivityCut) {
      const score = Math.min(1, (ratio - sensitivityCut) / 1.5 + 0.35)
      anomalies.push({
        timestamp: point.timestamp,
        value: point.value,
        severity: classifySeverity(score),
        type: 'isolation_outlier',
        explanation: `Point ${point.value.toFixed(3)} exhibits ${ratio.toFixed(2)}x average neighborhood isolation distance.`,
        confidence: Math.round(Math.min(98, 72 + score * 25)),
        source: point.source,
        score: Number(score.toFixed(3)),
      })
    }
  })
  return anomalies
}

export function trendAnomalyDetection(
  series: TimeSeriesData[],
  options: Partial<AnomalyDetectionModel> = {}
): DetectedAnomaly[] {
  const windowSize = Math.max(3, options.windowSize ?? 7)
  if (series.length <= windowSize) return []

  const anomalies: DetectedAnomaly[] = []
  for (let i = windowSize; i < series.length; i++) {
    const window = series.slice(i - windowSize, i).map((d) => d.value)
    const winMean = window.reduce((a, b) => a + b, 0) / window.length
    const winStd = Math.sqrt(window.reduce((a, b) => a + Math.pow(b - winMean, 2), 0) / window.length) || 0.05
    const diff = Math.abs(series[i].value - winMean)
    if (diff > winStd * (options.threshold ?? 2.5)) {
      const score = Math.min(1, diff / (winStd * 5))
      anomalies.push({
        timestamp: series[i].timestamp,
        value: series[i].value,
        severity: classifySeverity(score),
        type: 'trend_shift',
        explanation: `Value ${series[i].value.toFixed(3)} shifted away from ${windowSize}-point rolling mean ${winMean.toFixed(3)}.`,
        confidence: Math.round(Math.min(96, 68 + score * 25)),
        source: series[i].source,
        score: Number(score.toFixed(3)),
      })
    }
  }
  return anomalies
}

export function seasonalAnomalyDetection(
  series: TimeSeriesData[],
  options: Partial<AnomalyDetectionModel> = {}
): DetectedAnomaly[] {
  if (series.length < 12) return zScoreAnomalyDetection(series, options)
  const monthlyBuckets = new Map<number, number[]>()
  for (const pt of series) {
    const month = new Date(pt.timestamp).getUTCMonth()
    const bucket = monthlyBuckets.get(month) || []
    bucket.push(pt.value)
    monthlyBuckets.set(month, bucket)
  }

  const anomalies: DetectedAnomaly[] = []
  for (const pt of series) {
    const month = new Date(pt.timestamp).getUTCMonth()
    const bucket = monthlyBuckets.get(month) || [pt.value]
    if (bucket.length < 2) continue
    const mean = bucket.reduce((a, b) => a + b, 0) / bucket.length
    const std = Math.sqrt(bucket.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / bucket.length) || 0.05
    const z = Math.abs(pt.value - mean) / std
    if (z > (options.threshold ?? 2.2)) {
      const score = Math.min(1, z / 4.5)
      anomalies.push({
        timestamp: pt.timestamp,
        value: pt.value,
        severity: classifySeverity(score),
        type: 'seasonal_deviation',
        explanation: `Seasonal deviation (${z.toFixed(2)}σ) relative to historical baseline for month ${month + 1}.`,
        confidence: Math.round(Math.min(95, 70 + score * 22)),
        source: pt.source,
        score: Number(score.toFixed(3)),
      })
    }
  }
  return anomalies
}

export function detectMultiSourceAnomalies(
  series: TimeSeriesData[],
  model: AnomalyDetectionModel = { type: 'isolation_forest', sensitivity: 'medium', windowSize: 7, threshold: 2.5 }
): DetectedAnomaly[] {
  switch (model.type) {
    case 'z_score':
      return zScoreAnomalyDetection(series, model)
    case 'trend':
      return trendAnomalyDetection(series, model)
    case 'seasonal':
      return seasonalAnomalyDetection(series, model)
    case 'isolation_forest':
    default: {
      const iso = isolationForestDetection(series, model)
      const z = zScoreAnomalyDetection(series, model)
      const seen = new Set(iso.map((a) => a.timestamp))
      return [...iso, ...z.filter((a) => !seen.has(a.timestamp))]
    }
  }
}

export function validateAnomalyAcrossSources(
  anomalies: DetectedAnomaly[],
  secondarySeries: TimeSeriesData[],
  maxWindowHours: number = 72
): DetectedAnomaly[] {
  if (secondarySeries.length === 0) return anomalies
  const secondaryAnomalies = zScoreAnomalyDetection(secondarySeries, { sensitivity: 'high' })
  const maxMs = maxWindowHours * 60 * 60 * 1000

  return anomalies.map((anomaly) => {
    const t1 = new Date(anomaly.timestamp).getTime()
    const corroborated = secondaryAnomalies.some(
      (sec) => Math.abs(new Date(sec.timestamp).getTime() - t1) <= maxMs
    )
    return {
      ...anomaly,
      confidence: corroborated ? Math.min(99, anomaly.confidence + 10) : Math.max(50, anomaly.confidence - 5),
      explanation: corroborated
        ? `${anomaly.explanation} Corroborated by secondary telemetry.`
        : anomaly.explanation,
    }
  })
}

export function calculateAnomalyConfidence(anomaly: DetectedAnomaly): number {
  const base = anomaly.confidence ?? 75
  const severityBonus = anomaly.severity === 'high' ? 10 : anomaly.severity === 'medium' ? 5 : 0
  return Math.min(99, Math.max(0, base + severityBonus))
}

class AnomalyDetectionService {
  public async detect(input: AnomalyDetectionInput): Promise<AnomalyDetectionOutput> {
    const startTime = Date.now()
    const { dataPoints, sensitivity = 'medium' } = input

    if (dataPoints.length < 10) {
      return {
        anomalies: [],
        modelType: 'StandardDeviation',
        executionTime: Date.now() - startTime,
      }
    }

    const thresholdMultiplier = this.getThresholdMultiplier(sensitivity)
    const values = dataPoints.map((dp) => dp.value)
    const mean = values.reduce((sum, v) => sum + v, 0) / values.length
    const stdDev = Math.sqrt(
      values.map((v) => Math.pow(v - mean, 2)).reduce((sum, v) => sum + v, 0) / values.length
    ) || 1e-6

    const anomalies: Anomaly[] = []

    dataPoints.forEach((dp) => {
      const deviation = Math.abs(dp.value - mean)
      const deviationInStds = deviation / stdDev

      if (deviationInStds > thresholdMultiplier) {
        const severity = Math.min(1, (deviationInStds - thresholdMultiplier) / 3)
        anomalies.push({
          timestamp: dp.timestamp,
          value: dp.value,
          severity,
          reason: `Value ${dp.value.toFixed(2)} is ${deviationInStds.toFixed(1)} standard deviations from the mean (${mean.toFixed(2)}), exceeding the ${thresholdMultiplier.toFixed(1)}x threshold.`,
        })
      }
    })

    return {
      anomalies,
      modelType: 'StandardDeviation',
      executionTime: Date.now() - startTime,
    }
  }

  private getThresholdMultiplier(sensitivity: 'low' | 'medium' | 'high'): number {
    switch (sensitivity) {
      case 'low':
        return 4.0
      case 'medium':
        return 3.0
      case 'high':
        return 2.0
    }
  }
}

const anomalyDetectionService = new AnomalyDetectionService()
export default anomalyDetectionService
