import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const clientId = searchParams.get('clientId') || 'default-client'
  const now = new Date().toISOString()

  const simulatedMessages = [
    {
      topic: 'sensors/sensor-temp-01/data',
      clientId,
      payload: {
        id: 'sensor-temp-01',
        type: 'temperature',
        value: Number((26.5 + (Math.random() - 0.5) * 2.2).toFixed(2)),
        unit: '°C',
        latitude: 21.95,
        longitude: 88.85,
        timestamp: now,
        rssi: -62,
        battery: 92,
        quality: 96,
      },
    },
    {
      topic: 'sensors/sensor-hum-01/data',
      clientId,
      payload: {
        id: 'sensor-hum-01',
        type: 'humidity',
        value: Number((76 + (Math.random() - 0.5) * 6).toFixed(2)),
        unit: '%',
        latitude: 21.96,
        longitude: 88.86,
        timestamp: now,
        rssi: -68,
        battery: 88,
        quality: 94,
      },
    },
    {
      topic: 'sensors/sensor-soil-01/data',
      clientId,
      payload: {
        id: 'sensor-soil-01',
        type: 'soilMoisture',
        value: Number((64 + (Math.random() - 0.5) * 5).toFixed(2)),
        unit: '%',
        latitude: 21.94,
        longitude: 88.84,
        timestamp: now,
        rssi: -71,
        battery: 84,
        quality: 95,
      },
    },
    {
      topic: 'sensors/sensor-co2-01/data',
      clientId,
      payload: {
        id: 'sensor-co2-01',
        type: 'co2',
        value: Number((412 + (Math.random() - 0.5) * 24).toFixed(1)),
        unit: 'ppm',
        latitude: 21.97,
        longitude: 88.87,
        timestamp: now,
        rssi: -65,
        battery: 90,
        quality: 97,
      },
    },
  ]

  return NextResponse.json(simulatedMessages)
}
