import { useCityStore } from '../../store/useCityStore'
import { vehiclesData } from '../../data/vehicles'
import { ADDITIONAL_VEHICLE_COUNT } from '../city/ExpandedTraffic'

const eventLabels = {
  accident: 'Traffic Accident',
  powerOutage: 'Power Outage',
  fire: 'Building Fire',
  pollutionSpike: 'Pollution Spike',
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

  const aqiStatus = airQualityIndex > 150 ? 'Unhealthy' : airQualityIndex > 100 ? 'Sensitive Alert' : airQualityIndex > 50 ? 'Moderate' : 'Good'
  const congestion = activeEvent === 'accident' ? 'High' : gridLoad > 82 ? 'Moderate' : 'Flowing'
  const averageSpeed = Math.round((isSimulationRunning ? 38 : 0) * Math.min(simulationSpeed, 2.2))
  const signal = ['North / South Green', 'North / South Yellow', 'East / West Green', 'East / West Yellow'][trafficLightPhase]
  const activeVehicles = vehiclesData.length + ADDITIONAL_VEHICLE_COUNT + 10
  const title = activeView === 'traffic'
    ? 'Mobility Network'
    : activeView === 'energy'
      ? 'Energy Grid'
      : activeView === 'environment'
        ? 'Environment'
        : 'Event Operations'

  return (
    <aside className={`ui-view-panel view-${activeView}`} aria-live="polite">
      <div className="view-panel-heading">
        <div>
          <span className="panel-kicker">Focused dashboard</span>
          <h2>{title}</h2>
        </div>
        <span className="view-state-chip">{isSimulationRunning ? 'LIVE' : 'PAUSED'}</span>
      </div>

      {activeView === 'traffic' && (
        <div className="view-metric-grid">
          <Metric label="Active Vehicles" value={`${activeVehicles}`} accent />
          <Metric label="Signal Status" value={signal} />
          <Metric label="Average Speed" value={`${averageSpeed} km/h`} />
          <Metric label="Congestion" value={congestion} />
          <Metric label="Accident" value={activeEvent === 'accident' ? 'ACTIVE' : 'None'} />
          <Metric label="Surface Train" value={isSimulationRunning ? 'In service' : 'Holding'} />
          <Metric label="Metro" value={isSimulationRunning ? 'Operational' : 'Holding'} />
        </div>
      )}

      {activeView === 'energy' && (
        <div className="view-metric-grid">
          <Metric label="Total Demand" value={`${totalEnergyDemand.toFixed(2)} MW`} accent />
          <Metric label="Grid Load" value={`${gridLoad.toFixed(1)}%`} />
          <Metric label="Renewables" value={`${renewablePercentage.toFixed(1)}%`} />
          <Metric label="System" value={activeEvent === 'powerOutage' ? 'Degraded' : gridLoad > 90 ? 'High load' : 'Optimal'} />
          <Metric label="Power Outage" value={activeEvent === 'powerOutage' ? 'ACTIVE' : 'None'} />
          <div className="view-meter"><span style={{ width: `${Math.min(gridLoad, 100)}%` }} /></div>
        </div>
      )}

      {activeView === 'environment' && (
        <div className="view-metric-grid">
          <Metric label="AQI" value={`${airQualityIndex}`} accent />
          <Metric label="Air Quality" value={aqiStatus} />
          <Metric label="Weather" value={weatherMode[0].toUpperCase() + weatherMode.slice(1)} />
          <Metric label="Time" value={timeOfDay === 'day' ? 'Day' : 'Night'} />
          <Metric label="Pollution" value={`${pollutionLevel.toFixed(0)} index`} />
          <Metric label="Renewables" value={`${renewablePercentage.toFixed(1)}%`} />
        </div>
      )}

      {activeView === 'events' && (
        <div>
          <div className="view-metric-grid event-summary">
            <Metric label="Current Event" value={activeEvent ? eventLabels[activeEvent] : 'None'} accent={Boolean(activeEvent)} />
            <Metric label="Status" value={activeEvent ? (activeEvent === 'fire' || activeEvent === 'powerOutage' ? 'Critical' : 'Active') : 'Normal'} />
          </div>
          <div className="view-event-controls">
            {(Object.keys(eventLabels) as Array<keyof typeof eventLabels>).map((event) => (
              <button key={event} type="button" className={activeEvent === event ? 'active' : ''} onClick={() => triggerEvent(event)}>
                {eventLabels[event]}
              </button>
            ))}
            {activeEvent && <button type="button" className="resolve" onClick={clearEvent}>Resolve Event</button>}
          </div>
        </div>
      )}
    </aside>
  )
}

