import { create } from 'zustand'
import { initialQuality } from '../world/quality'

export type CameraMode = 'overview' | 'buildingFocus' | 'street'
export type DashboardView = 'overview' | 'traffic' | 'energy' | 'environment' | 'events'

export type TimeOfDay = 'day' | 'sunset' | 'night'
export type WeatherMode = 'sunny' | 'rain' | 'fog'
export type Quality = 'high' | 'balanced'

interface CityState {
  selectedBuildingId: string | null
  selectBuilding: (id: string | null) => void
  clearSelectedBuilding: () => void
  trafficLightPhase: number // 0: NS_GREEN, 1: NS_YELLOW, 2: EW_GREEN, 3: EW_YELLOW
  tickTrafficLight: () => void
  isSimulationRunning: boolean
  simulationSpeed: number
  toggleSimulation: () => void
  setSimulationSpeed: (speed: number) => void
  // Phase 11: Camera navigation modes
  cameraMode: CameraMode
  setCameraMode: (mode: CameraMode) => void
  activeView: DashboardView
  setActiveView: (view: DashboardView) => void
  // Phase 7: Energy + Pollution metrics
  simTime: number
  totalEnergyDemand: number // MW
  gridLoad: number // %
  renewablePercentage: number // %
  pollutionLevel: number
  airQualityIndex: number
  updateCityMetrics: (elapsedSimSeconds: number) => void
  // Phase 8: Weather + Day/Night
  weatherMode: WeatherMode
  timeOfDay: TimeOfDay
  setWeatherMode: (mode: WeatherMode) => void
  setTimeOfDay: (time: TimeOfDay) => void
  // Phase 9: City Events
  activeEvent: 'accident' | 'powerOutage' | 'fire' | 'pollutionSpike' | null
  eventPollutionModifier: number
  triggerEvent: (event: 'accident' | 'powerOutage' | 'fire' | 'pollutionSpike') => void
  clearEvent: () => void
  // Presentation
  quality: Quality
  setQuality: (quality: Quality) => void
  tourStep: number | null
  setTourStep: (step: number | null) => void
}

export const useCityStore = create<CityState>((set) => ({
  selectedBuildingId: null,
  selectBuilding: (id) => set({ selectedBuildingId: id }),
  clearSelectedBuilding: () => set({ selectedBuildingId: null }),
  trafficLightPhase: 0,
  tickTrafficLight: () =>
    set((state) => ({
      trafficLightPhase: (state.trafficLightPhase + 1) % 4,
    })),
  isSimulationRunning: true,
  simulationSpeed: 1,
  toggleSimulation: () =>
    set((state) => ({ isSimulationRunning: !state.isSimulationRunning })),
  setSimulationSpeed: (speed) => set({ simulationSpeed: speed }),
  cameraMode: 'overview',
  setCameraMode: (mode) => set({ cameraMode: mode }),
  activeView: 'overview',
  setActiveView: (view) => set({ activeView: view }),

  // Phase 7 Default State
  simTime: 0,
  totalEnergyDemand: 10.5,
  gridLoad: 65,
  renewablePercentage: 35,
  pollutionLevel: 50,
  airQualityIndex: 57,

  updateCityMetrics: (elapsedSimSeconds) =>
    set((state) => {
      const newSimTime = state.simTime + elapsedSimSeconds

      // 1. Energy Simulation (Target: 8–16 MW)
      const energyBase = 12.0
      const energyFluctuation =
        Math.sin(newSimTime * 0.04) * 3.6 + Math.cos(newSimTime * 0.11) * 0.4
      const totalEnergyDemand = Math.max(8.0, Math.min(16.0, energyBase + energyFluctuation))

      // 2. Grid Load (Target: 45–95% baseline)
      const loadPercentage = 45 + ((totalEnergyDemand - 8.0) / 8.0) * 50
      const loadNoise = Math.sin(newSimTime * 0.35) * 1.5
      // Power outage stresses grid by +20%
      const powerOutageLoad = state.activeEvent === 'powerOutage' ? 20.0 : 0.0
      const gridLoad = Math.max(45.0, Math.min(99.0, loadPercentage + loadNoise + powerOutageLoad))

      // 3. Renewable Percentage (Target: 25–45%)
      const renewableBase = 35.0
      const renewableFluctuation =
        Math.sin(newSimTime * 0.02) * 9.0 + Math.cos(newSimTime * 0.08) * 1.0
      const renewablePercentage = Math.max(
        25.0,
        Math.min(45.0, renewableBase + renewableFluctuation)
      )

      // 4. Pollution & AQI Simulation
      const basePollution = totalEnergyDemand * 5.0
      const trafficFluctuation = 25.0 + Math.sin(newSimTime * 0.06) * 10.0
      const basePollutionLevel = basePollution + trafficFluctuation

      // Weather influence on AQI: Rain cleans air (-15), Fog traps pollutants (+25)
      const weatherModifier =
        state.weatherMode === 'rain' ? -15 : state.weatherMode === 'fog' ? 25 : 0

      // Dynamic Event Pollution Modifier: Set to 80 on active spike, decays smoothly when cleared
      let newEventModifier = state.eventPollutionModifier
      if (state.activeEvent === 'pollutionSpike') {
        newEventModifier = 80.0
      } else {
        newEventModifier = Math.max(0.0, state.eventPollutionModifier - elapsedSimSeconds * 8.0)
      }

      const pollutionLevel = basePollutionLevel + (newEventModifier * 0.6)

      const aqiBase = 52.0
      const aqiWave = Math.sin(newSimTime * 0.02) * 24.0 + Math.cos(newSimTime * 0.09) * 5.0
      const peakEffect = (totalEnergyDemand - 12.0) * 4.0
      const airQualityIndex = Math.max(
        15,
        Math.min(220, Math.round(aqiBase + aqiWave + peakEffect + weatherModifier + newEventModifier))
      )

      return {
        simTime: newSimTime,
        totalEnergyDemand,
        gridLoad,
        renewablePercentage,
        pollutionLevel,
        airQualityIndex,
        eventPollutionModifier: newEventModifier,
      }
    }),

  // Phase 8 Default State
  weatherMode: 'sunny',
  timeOfDay: 'sunset',
  setWeatherMode: (mode) => set({ weatherMode: mode }),
  setTimeOfDay: (time) => set({ timeOfDay: time }),

  // Phase 9 Default State
  activeEvent: null,
  eventPollutionModifier: 0,
  triggerEvent: (event) => set({ activeEvent: event }),
  clearEvent: () => set({ activeEvent: null }),

  quality: initialQuality(),
  setQuality: (quality) => set({ quality }),
  tourStep: null,
  setTourStep: (tourStep) => set({ tourStep }),
}))
