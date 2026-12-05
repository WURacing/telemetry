import { defineStore } from 'pinia'
import { ref, type Ref } from 'vue'

// Uses the pipe (|) to delineate different possible types of "Telemetry Fields"
export type TelemetryField =
  | 'Time'
  | 'LatAcc'
  | 'LongAcc'
  | 'GPSSpeed'
  | 'GPSXPos'
  | 'GPSYPos'
  | 'EngineRPM'
  | 'ThrottlePosition'
  | 'FrBrakePressure'
  | 'RrBrakePressure'
  | 'FuelPressure'
  | 'OilPressure'
  | 'OilTemp'
  | 'ExternalVoltage'
  | 'MAP'
  | 'MAT'
  | 'SteeringAngle'
  | 'GearPos'
  | 'Lambda'
  | 'CoolantTemp'
  | 'ShockPotFL'
  | 'ShockPotFR'
  | 'ShockPotRL'
  | 'ShockPotRR'

// Using hash maps for something that isn't leetcode
type TelemetryState = Record<TelemetryField, Ref<number[]>>

type TelemetryPayload = Partial<Record<TelemetryField, number[]>>

const telemetryFields: TelemetryField[] = [
  'Time',
  'LatAcc',
  'LongAcc',
  'GPSSpeed',
  'GPSXPos',
  'GPSYPos',
  'EngineRPM',
  'ThrottlePosition',
  'FrBrakePressure',
  'RrBrakePressure',
  'FuelPressure',
  'OilPressure',
  'OilTemp',
  'ExternalVoltage',
  'MAP',
  'MAT',
  'SteeringAngle',
  'GearPos',
  'Lambda',
  'CoolantTemp',
  'ShockPotFL',
  'ShockPotFR',
  'ShockPotRL',
  'ShockPotRR',
]

// For every field in telemetryFields, init that field as an empty array
// We use ref() so that charts can update upon receiving data
const createTelemetryState = (): TelemetryState => telemetryFields.reduce((acc, field) => {
  acc[field] = ref([])
  return acc
}, {} as TelemetryState)

export const useFileStoreStore = defineStore('fileStore', () => {
  const isLive = ref(false)
  const sampleRate = ref(100)
  const packetLoss = ref('0.02')
  const lastPacketTime = ref<string | null>(null)

  // Lap tracking properties
  const laps = ref<any[]>([])
  const lastLapTime = ref<string | null>(null)
  const bestLapTime = ref<string | null>(null)
  const lapDelta = ref<string | null>(null)

  const state = createTelemetryState()

  const applyPayload = (payload: TelemetryPayload) => {
    (Object.entries(payload) as [TelemetryField, number[]][]).forEach(([field, data]) => {
      state[field].value = Array.isArray(data) ? data : []
    })
  }

  const updateCollectedData = (payload: TelemetryPayload) => {
    applyPayload(payload)
  }

  const clearCollectedData = () => {
    const emptyPayload = telemetryFields.reduce<TelemetryPayload>((acc, field) => {
      acc[field] = []
      return acc
    }, {})
    applyPayload(emptyPayload)
  }

  const setLiveMode = (active: boolean) => {
    isLive.value = active
  }

  // Automatically check if the Python/Flask backend is online
  const checkConnection = async () => {
    try {
      const response = await fetch('http://localhost:4000/status', {
        method: 'GET',
        signal: AbortSignal.timeout(1000)
      })
      if (response.ok) {
        isLive.value = true
        lastPacketTime.value = new Date().toLocaleTimeString()
      } else {
        isLive.value = false
      }
    } catch (error) {
      isLive.value = false
    }
  }

  return {
    ...state,
    isLive,
    sampleRate,
    packetLoss,
    lastPacketTime,
    laps,
    lastLapTime,
    bestLapTime,
    lapDelta,
    setLiveMode,
    updateCollectedData,
    clearCollectedData,
    checkConnection
  }
})