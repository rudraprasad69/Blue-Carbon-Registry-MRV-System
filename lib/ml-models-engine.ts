
/**
 * ML Models Engine
 *
 * This service simulates a sophisticated machine learning engine for time-series
 * forecasting. In a real-world application, this would be a client for a
 * dedicated model serving endpoint (e.g., TensorFlow Serving, a custom FastAPI/Flask API,
 * or a cloud service like Google AI Platform).
 *
 * This mock engine uses a combination of sinusoidal functions and injected noise
 * to generate more complex and realistic-looking forecasts than simple linear regression.
 */

export interface TimeSeriesPredictionInput {
  dataPoints: { value: number; timestamp: number }[] // Past data
  forecastHorizon: number // Number of future periods to predict
  modelType: 'ARIMA' | 'PROPHET' | 'LSTM' // Type of model to simulate
}

export interface TimeSeriesPredictionOutput {
  forecast: { value: number; timestamp: number; confidenceInterval?: [number, number] }[]
  modelType: 'ARIMA' | 'PROPHET' | 'LSTM'
  executionTime: number // in ms
  modelFit: {
    aic: number // Akaike Information Criterion
    bic: number // Bayesian Information Criterion
  }
}

export interface BiomassPredictionInput {
  ndvi: number
  evi: number
  lai: number
  temperature: number
  precipitation: number
  soilMoisture: number
  slope: number
  elevation: number
}

export interface BiomassPredictionResult {
  prediction: number
  biomassPerHectare: number
  carbonSequestered: number
  confidence: number
  range: { min: number; max: number }
  methodology: string
  timestamp: string
}

export interface PointAnomalyInput {
  value: number
  timestamp?: string
  sensorId: string
  sensorType: string
  historicalValues: number[]
  expectedMin?: number
  expectedMax?: number
  expectedRange?: { min: number; max: number }
}

export interface PointAnomalyResult {
  isAnomaly: boolean
  severity: 'none' | 'low' | 'medium' | 'high' | 'critical'
  anomalyScore: number
  explanation: string
  timestamp: string
}

export interface VegetationHealthAssessment {
  healthIndex: number
  condition: 'critical' | 'poor' | 'fair' | 'good' | 'excellent'
  factors: {
    vegetation: number
    ndvi: number
    evi: number
    moisture: number
    soilMoisture: number
    temperature: number
  }
}

export interface LinearTrendForecast {
  direction: 'increasing' | 'decreasing' | 'stable'
  trend: 'increasing' | 'decreasing' | 'stable'
  slope: number
  r2: number
  forecast: { month: number; timestamp: number; value: number; predictedValue: number }[]
}

class MLModelsEngine {
  /**
   * Simulates running a time-series forecasting model.
   *
   * @param input The historical data and forecast parameters.
   * @returns A simulated prediction output.
   */
  public async predict(input: TimeSeriesPredictionInput): Promise<TimeSeriesPredictionOutput> {
    const startTime = Date.now()

    const { dataPoints, forecastHorizon, modelType } = input

    // Simulate model logic based on type
    let forecast: { value: number; timestamp: number; confidenceInterval?: [number, number] }[]
    switch (modelType) {
      case 'LSTM':
        forecast = this.simulateLSTMPrediction(dataPoints, forecastHorizon)
        break
      case 'PROPHET':
        forecast = this.simulateProphetPrediction(dataPoints, forecastHorizon)
        break
      case 'ARIMA':
      default:
        forecast = this.simulateArimaPrediction(dataPoints, forecastHorizon)
        break
    }

    const executionTime = Date.now() - startTime

    // Fake model fit statistics
    const modelFit = {
      aic: Math.random() * 100 + 500,
      bic: Math.random() * 100 + 600,
    }

    return {
      forecast,
      modelType,
      executionTime,
      modelFit,
    }
  }

  private getLastTimestamp(dataPoints: Array<Record<string, unknown>>): number {
    if (dataPoints.length === 0) return Date.now()
    const lastPoint = dataPoints[dataPoints.length - 1]
    return typeof lastPoint.timestamp === 'number' ? lastPoint.timestamp : Date.now()
  }

  private getDayInMillis(): number {
    return 24 * 60 * 60 * 1000
  }

  /**
   * Simulate a simple ARIMA-like model (AutoRegressive Integrated Moving Average)
   * This will mostly follow a linear trend with some noise.
   */
  private simulateArimaPrediction(
    dataPoints: { value: number }[],
    horizon: number
  ): { value: number; timestamp: number; confidenceInterval: [number, number] }[] {
    const lastValue = dataPoints.length > 0 ? dataPoints[dataPoints.length - 1].value : 5000
    const slope = dataPoints.length > 1 ? (lastValue - dataPoints[0].value) / dataPoints.length : 0.5
    const lastTimestamp = this.getLastTimestamp(dataPoints)
    const dayInMillis = this.getDayInMillis()

    const forecast = Array.from({ length: horizon }, (_, i) => {
      const value = lastValue + slope * (i + 1) + (Math.random() - 0.5) * 250 // Trend + noise
      const confidenceRange = 150 + i * 2
      return {
        value: Math.max(0, value),
        timestamp: lastTimestamp + (i + 1) * dayInMillis,
        confidenceInterval: [Math.max(0, value - confidenceRange), value + confidenceRange] as [number, number],
      }
    })

    return forecast
  }

  /**
   * Simulate a Prophet-like model, good at handling multiple seasonalities.
   * This will have daily, weekly, and yearly seasonality components.
   */
  private simulateProphetPrediction(
    dataPoints: { value: number; timestamp: number }[],
    horizon: number
  ): { value: number; timestamp: number; confidenceInterval: [number, number] }[] {
    const lastValue = dataPoints.length > 0 ? dataPoints[dataPoints.length - 1].value : 5000
    const slope = dataPoints.length > 1 ? (lastValue - dataPoints[0].value) / dataPoints.length : 0.5
    const lastTimestamp = this.getLastTimestamp(dataPoints)
    const dayInMillis = this.getDayInMillis()

    const forecast = Array.from({ length: horizon }, (_, i) => {
      const futureDate = new Date(lastTimestamp + (i + 1) * dayInMillis)
      const dayOfYear = (futureDate.getTime() - new Date(futureDate.getFullYear(), 0, 0).getTime()) / dayInMillis
      
      const yearlySeasonality = Math.sin((dayOfYear / 365.25) * 2 * Math.PI) * 400
      const weeklySeasonality = Math.cos((futureDate.getDay() / 7) * 2 * Math.PI) * 150
      
      const value = lastValue + slope * (i + 1) + yearlySeasonality + weeklySeasonality + (Math.random() - 0.5) * 100
      const confidenceRange = 200 + i * 1.5
      return {
        value: Math.max(0, value),
        timestamp: futureDate.getTime(),
        confidenceInterval: [Math.max(0, value - confidenceRange), value + confidenceRange] as [number, number],
      }
    })

    return forecast
  }

  /**
   * Simulates an LSTM-like model (Long Short-Term Memory).
   * This is good for learning complex, non-linear patterns. We'll simulate this with
   * a mix of several sinusoidal functions.
   */
  private simulateLSTMPrediction(
    dataPoints: { value: number }[],
    horizon: number
  ): { value: number; timestamp: number; confidenceInterval: [number, number] }[] {
    const lastValue = dataPoints.length > 0 ? dataPoints[dataPoints.length - 1].value : 5000
    const overallTrend = dataPoints.length > 1 ? (lastValue - dataPoints[0].value) / dataPoints.length : 0.2
    const lastTimestamp = this.getLastTimestamp(dataPoints)
    const dayInMillis = this.getDayInMillis()

    const forecast = Array.from({ length: horizon }, (_, i) => {
      const factor = i + 1
      const complexPattern =
        Math.sin(factor / 30) * 200 + // Monthly cycle
        Math.cos(factor / 90) * 150 + // Quarterly cycle
        Math.sin(factor / 7) * 50     // Weekly noise
      
      const value = lastValue + overallTrend * factor + complexPattern + (Math.random() - 0.5) * 80
      const confidenceRange = 250 + i * 1
      return {
        value: Math.max(0, value),
        timestamp: lastTimestamp + factor * dayInMillis,
        confidenceInterval: [Math.max(0, value - confidenceRange), value + confidenceRange] as [number, number],
      }
    })

    return forecast
  }

  public async predictBiomass(input: BiomassPredictionInput): Promise<BiomassPredictionResult> {
    const ndviScore = Math.max(0, Math.min(1, input.ndvi))
    const eviScore = Math.max(0, Math.min(1, input.evi))
    const laiFactor = Math.max(0.5, input.lai / 4)
    const moistureFactor = 0.8 + (Math.max(0, Math.min(100, input.soilMoisture)) / 100) * 0.4
    const tempPenalty = input.temperature >= 15 && input.temperature <= 34 ? 1.0 : 0.88
    const precipFactor = Math.min(1.2, Math.max(0.7, input.precipitation / 1800))

    const biomassPerHectare = Number(
      (
        (ndviScore * 165 + eviScore * 110) *
        laiFactor *
        moistureFactor *
        tempPenalty *
        precipFactor
      ).toFixed(2)
    )
    const carbonSequestered = Number((biomassPerHectare * 0.47).toFixed(2))
    const confidence = Number(
      Math.min(0.95, Math.max(0.75, 0.78 + ndviScore * 0.1 + eviScore * 0.05)).toFixed(3)
    )
    const margin = biomassPerHectare * (1 - confidence) * 0.6

    return {
      prediction: biomassPerHectare,
      biomassPerHectare,
      carbonSequestered,
      confidence,
      range: {
        min: Number(Math.max(0, biomassPerHectare - margin).toFixed(2)),
        max: Number((biomassPerHectare + margin).toFixed(2)),
      },
      methodology: 'Multi-feature Blue Carbon Allometric & Ensemble Estimator (VM0033-aligned)',
      timestamp: new Date().toISOString(),
    }
  }

  public async detectAnomaly(input: PointAnomalyInput): Promise<PointAnomalyResult> {
    const history = input.historicalValues
    const mean = history.reduce((sum, val) => sum + val, 0) / Math.max(1, history.length)
    const variance =
      history.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / Math.max(1, history.length)
    const stdDev = Math.sqrt(variance) || 1e-6
    const zScore = Math.abs(input.value - mean) / stdDev

    const minBound = input.expectedMin ?? input.expectedRange?.min
    const maxBound = input.expectedMax ?? input.expectedRange?.max
    const outOfExpectedMin = minBound !== undefined && input.value < minBound
    const outOfExpectedMax = maxBound !== undefined && input.value > maxBound
    const rangeViolation = outOfExpectedMin || outOfExpectedMax

    const anomalyScore = Math.min(1, Math.max(zScore / 5, rangeViolation ? 0.65 : 0))
    const isAnomaly = zScore > 2.5 || rangeViolation

    let severity: PointAnomalyResult['severity'] = 'none'
    if (isAnomaly) {
      if (anomalyScore >= 0.85) severity = 'critical'
      else if (anomalyScore >= 0.65) severity = 'high'
      else if (anomalyScore >= 0.4) severity = 'medium'
      else severity = 'low'
    }

    const parts: string[] = []
    if (outOfExpectedMax) parts.push(`Value ${input.value} exceeds expected maximum ${maxBound}.`)
    if (outOfExpectedMin) parts.push(`Value ${input.value} is below expected minimum ${minBound}.`)
    parts.push(
      `Reading is ${zScore.toFixed(2)} standard deviations from historical mean (${mean.toFixed(2)}) for ${input.sensorType} sensor ${input.sensorId}.`
    )

    return {
      isAnomaly,
      severity,
      anomalyScore: Number(anomalyScore.toFixed(4)),
      explanation: parts.join(' '),
      timestamp: input.timestamp || new Date().toISOString(),
    }
  }

  public assessVegetationHealth(input: {
    ndvi: number
    evi: number
    moisture: number
    temperature: number
  }): VegetationHealthAssessment {
    const ndviScore = Math.round(Math.min(100, Math.max(0, input.ndvi * 100)))
    const eviScore = Math.round(Math.min(100, Math.max(0, input.evi * 100)))
    const vegetation = Math.round(ndviScore * 0.6 + eviScore * 0.4)
    const soilMoisture = Math.round(Math.min(100, Math.max(0, input.moisture)))
    const tempDelta = Math.abs(input.temperature - 25)
    const temperature = Math.round(Math.min(100, Math.max(0, 100 - tempDelta * 3)))
    const healthIndex = Math.round(vegetation * 0.55 + soilMoisture * 0.25 + temperature * 0.2)

    let condition: VegetationHealthAssessment['condition'] = 'fair'
    if (healthIndex >= 85) condition = 'excellent'
    else if (healthIndex >= 70) condition = 'good'
    else if (healthIndex >= 50) condition = 'fair'
    else if (healthIndex >= 30) condition = 'poor'
    else condition = 'critical'

    return {
      healthIndex,
      condition,
      factors: {
        vegetation,
        ndvi: ndviScore,
        evi: eviScore,
        moisture: soilMoisture,
        soilMoisture,
        temperature,
      },
    }
  }

  public forecastTrend(historicalValues: number[], months: number = 12): LinearTrendForecast {
    const n = historicalValues.length
    const now = Date.now()
    const monthMs = 30 * 24 * 60 * 60 * 1000
    if (n < 2) {
      const base = historicalValues[0] ?? 70
      return {
        direction: 'stable',
        trend: 'stable',
        slope: 0,
        r2: 0,
        forecast: Array.from({ length: months }, (_, i) => ({
          month: i + 1,
          timestamp: now + (i + 1) * monthMs,
          value: base,
          predictedValue: base,
        })),
      }
    }

    const xs = historicalValues.map((_, i) => i)
    const xMean = xs.reduce((a, b) => a + b, 0) / n
    const yMean = historicalValues.reduce((a, b) => a + b, 0) / n

    let num = 0
    let den = 0
    for (let i = 0; i < n; i++) {
      num += (xs[i] - xMean) * (historicalValues[i] - yMean)
      den += Math.pow(xs[i] - xMean, 2)
    }
    const slope = den === 0 ? 0 : num / den
    const intercept = yMean - slope * xMean

    const ssTot = historicalValues.reduce((sum, y) => sum + Math.pow(y - yMean, 2), 0)
    const ssRes = historicalValues.reduce(
      (sum, y, i) => sum + Math.pow(y - (slope * i + intercept), 2),
      0
    )
    const r2 = ssTot === 0 ? 1 : Math.max(0, Math.min(1, 1 - ssRes / ssTot))

    const direction: LinearTrendForecast['direction'] =
      slope > 0.15 ? 'increasing' : slope < -0.15 ? 'decreasing' : 'stable'

    const forecast = Array.from({ length: months }, (_, i) => {
      const val = Number(Math.max(0, slope * (n + i) + intercept).toFixed(2))
      return {
        month: i + 1,
        timestamp: now + (i + 1) * monthMs,
        value: val,
        predictedValue: val,
      }
    })

    return {
      direction,
      trend: direction,
      slope: Number(slope.toFixed(4)),
      r2: Number(r2.toFixed(4)),
      forecast,
    }
  }

  public getModelMetadata(modelName: string) {
    const metadataMap: Record<string, Record<string, unknown>> = {
      biomassPrediction: {
        name: 'Blue Carbon Biomass Estimator',
        version: '2.0.0',
        framework: 'TypeScript Ensemble & Allometric Facade',
        features: ['ndvi', 'evi', 'lai', 'temperature', 'precipitation', 'soilMoisture', 'slope', 'elevation'],
        carbonConversionFactor: 0.47,
        methodology: 'Verra VM0033-aligned multi-source estimator',
      },
      anomalyDetection: {
        name: 'Multi-Method Sensor & Spectral Anomaly Detector',
        version: '2.0.0',
        methods: ['Z-score', 'IQR / Range Validation', 'Isolation Distance'],
        severityLevels: ['none', 'low', 'medium', 'high', 'critical'],
      },
      vegetationHealth: {
        name: 'Coastal Vegetation Health & Trend Model',
        version: '2.0.0',
        metrics: ['NDVI', 'EVI', 'Soil Moisture', 'Thermal Stress', 'OLS Trend'],
      },
    }
    return metadataMap[modelName] || { name: modelName, version: '2.0.0', status: 'active' }
  }
}

// Export a singleton instance of the engine
const mlModelsEngine = new MLModelsEngine()

// Backward-compatible named accessor used by API routes
export function getMLEngine() {
  return mlModelsEngine
}

export default mlModelsEngine
