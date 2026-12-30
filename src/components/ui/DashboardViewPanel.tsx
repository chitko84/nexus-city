import { useCityStore } from '../../store/useCityStore'
import { vehiclesData } from '../../data/vehicles'
import { airQuality } from './airQuality'
import { fleet } from '../../world/fleet'

const eventLabels = {
  accident: 'Traffic accident',
  powerOutage: 'Power outage',
  fire: 'Building fire',
  pollutionSpike: 'Pollution spike',
} as const

function Metric({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className="view-metric">
      <span>{label}</span>
      <strong className={accent ? 'accent' : ''}>{value}</strong>
    </div>
  )
}

export function DashboardViewPanel() {
  const activeView = useCityStore((state) => state.activeView)
  const isSimulationRunning = useCityStore((state) => state.isSimulationRunning)
  const simulationSpeed = useCityStore((state) => state.simulationSpeed)
  const trafficLightPhase = useCityStore((state) => state.trafficLightPhase)
  const totalEnergyDemand = useCityStore((state) => state.totalEnergyDemand)
  const gridLoad = useCityStore((state) => state.gridLoad)
  const renewablePercentage = useCityStore((state) => state.renewablePercentage)
  const pollutionLevel = useCityStore((state) => state.pollutionLevel)
  const airQualityIndex = useCityStore((state) => state.airQualityIndex)
  const weatherMode = useCityStore((state) => state.weatherMode)
  const timeOfDay = useCityStore((state) => state.timeOfDay)
  const activeEvent = useCityStore((state) => state.activeEvent)
  const triggerEvent = useCityStore((state) => state.triggerEvent)
  const clearEvent = useCityStore((state) => state.clearEvent)

  if (activeView === 'overview') return null

  const aqiStatus = airQuality(airQualityIndex).label
  const congestion = activeEvent === 'accident' ? 'High' : gridLoad > 82 ? 'Moderate' : 'Flowing'
  const averageSpeed = Math.round((isSimulationRunning ? 38 : 0) * Math.min(simulationSpeed, 2.2))
  const signal = ['North–south green', 'North–south yellow', 'East–west green', 'East–west yellow'][trafficLightPhase]
  const activeVehicles = vehiclesData.length + fleet.length + 10
  const title = activeView === 'traffic'
    ? 'Traffic'
    : activeView === 'energy'
      ? 'Energy grid'
      : activeView === 'environment'
        ? 'Environment'
        : 'Incidents'

  return (
    <aside className={`ui-view-panel view-${activeView}`} aria-live="polite">
      <h2>{title}</h2>

      {activeView === 'traffic' && (
        <div className="view-metric-grid">
          <Metric label="Vehicles" value={`${activeVehicles}`} accent />
          <Metric label="Central signals" value={signal} />
          <Metric label="Average speed" value={`${averageSpeed} km/h`} />
          <Metric label="Congestion" value={congestion} />
          <Metric label="Accident" value={activeEvent === 'accident' ? 'Active' : 'None'} />
          <Metric label="Surface train" value={isSimulationRunning ? 'In service' : 'Holding'} />
          <Metric label="Metro" value={isSimulationRunning ? 'Operational' : 'Holding'} />
        </div>
      )}

      {activeView === 'energy' && (
        <div className="view-metric-grid">
          <Metric label="Demand" value={`${totalEnergyDemand.toFixed(2)} MW`} accent />
          <Metric label="Grid load" value={`${gridLoad.toFixed(1)}%`} />
          <Metric label="Renewables" value={`${renewablePercentage.toFixed(1)}%`} />
          <Metric label="System" value={activeEvent === 'powerOutage' ? 'Degraded' : gridLoad > 90 ? 'High load' : 'Optimal'} />
          <Metric label="Power outage" value={activeEvent === 'powerOutage' ? 'Active' : 'None'} />
          <div className="view-meter"><span style={{ width: `${Math.min(gridLoad, 100)}%` }} /></div>
        </div>
      )}

      {activeView === 'environment' && (
        <div className="view-metric-grid">
          <Metric label="AQI" value={`${Math.round(airQualityIndex)}`} accent />
          <Metric label="Air quality" value={aqiStatus} />
          <Metric label="Weather" value={weatherMode[0].toUpperCase() + weatherMode.slice(1)} />
          <Metric label="Time" value={timeOfDay[0].toUpperCase() + timeOfDay.slice(1)} />
          <Metric label="Pollution" value={`${pollutionLevel.toFixed(0)} index`} />
          <Metric label="Renewables" value={`${renewablePercentage.toFixed(1)}%`} />
        </div>
      )}

      {activeView === 'events' && (
        <div>
          <div className="view-metric-grid event-summary">
            <Metric label="Current" value={activeEvent ? eventLabels[activeEvent] : 'None'} accent={Boolean(activeEvent)} />
            <Metric label="Status" value={activeEvent ? (activeEvent === 'fire' || activeEvent === 'powerOutage' ? 'Critical' : 'Active') : 'Normal'} />
          </div>
          <div className="view-event-controls">
            {(Object.keys(eventLabels) as Array<keyof typeof eventLabels>).map((event) => (
              <button key={event} type="button" className={activeEvent === event ? 'active' : ''} onClick={() => triggerEvent(event)}>
                {eventLabels[event]}
              </button>
            ))}
            {activeEvent && <button type="button" className="resolve" onClick={clearEvent}>Resolve incident</button>}
          </div>
        </div>
      )}
    </aside>
  )
}

