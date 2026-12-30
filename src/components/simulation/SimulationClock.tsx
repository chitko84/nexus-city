import { useEffect } from 'react'
import { useCityStore } from '../../store/useCityStore'

const TICK_MS = 500

/** Advances energy, traffic and air quality readings while the simulation is running. */
export function SimulationClock() {
  const running = useCityStore((state) => state.isSimulationRunning)
  useEffect(() => {
    if (!running) return
    const timer = window.setInterval(() => {
      const { simulationSpeed, updateCityMetrics } = useCityStore.getState()
      updateCityMetrics((TICK_MS / 1000) * simulationSpeed)
    }, TICK_MS)
    return () => window.clearInterval(timer)
  }, [running])
  return null
}
