import { useState } from 'react'
import { useCityStore } from '../../store/useCityStore'

export function CityStatus() {
  const [isCollapsed, setIsCollapsed] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(max-width: 768px)').matches,
  )
  const totalEnergyDemand = useCityStore((state) => state.totalEnergyDemand)
  const gridLoad = useCityStore((state) => state.gridLoad)
  const renewablePercentage = useCityStore((state) => state.renewablePercentage)
  const aqi = useCityStore((state) => state.airQualityIndex)
  const weatherMode = useCityStore((state) => state.weatherMode)
  const timeOfDay = useCityStore((state) => state.timeOfDay)

  // Determine AQI category and styling
  let aqiLabel = 'Good'
  let aqiClass = 'good'

  if (aqi > 150) {
    aqiLabel = 'Unhealthy'
    aqiClass = 'unhealthy'
  } else if (aqi > 100) {
    aqiLabel = 'Sensitive Alert'
    aqiClass = 'sensitive'
  } else if (aqi > 50) {
    aqiLabel = 'Moderate'
    aqiClass = 'moderate'
  }

  const capitalize = (str: string) => str.charAt(0).toUpperCase() + str.slice(1)

  return (
    <aside className={`ui-status-panel${isCollapsed ? ' status-collapsed' : ''}`} aria-label="Live city status">
      <div className="panel-heading compact-heading">
        <div>
          <span className="panel-kicker">City operations</span>
          <h2>City Status</h2>
        </div>
        <div className="status-heading-actions">
          <span className="telemetry-indicator">Live telemetry</span>
          <button
            type="button"
            className="status-collapse-btn"
            onClick={() => setIsCollapsed((collapsed) => !collapsed)}
            aria-expanded={!isCollapsed}
            aria-controls="city-status-content"
          >
            {isCollapsed ? 'Expand' : 'Collapse'}
          </button>
        </div>
      </div>

      <div id="city-status-content" className="status-panel-content">
        <div className="status-section">
        <div className="status-section-heading">
          <h3 className="section-title">Energy</h3>
          <span className="section-code">PWR</span>
        </div>
        <div className="status-row">
          <span className="status-label">Total Demand</span>
          <span className="status-value">{totalEnergyDemand.toFixed(2)} MW</span>
        </div>
        <div className="status-row">
          <span className="status-label">Grid Load</span>
          <span className="status-value">{gridLoad.toFixed(1)}%</span>
        </div>
        <div className="status-row">
          <span className="status-label">Renewable %</span>
          <span className="status-value">{renewablePercentage.toFixed(1)}%</span>
        </div>
        <div className="metric-track" aria-hidden="true">
          <span style={{ width: `${Math.min(gridLoad, 100)}%` }} />
        </div>
        </div>

        <div className="status-divider" />

        <div className="status-section">
        <div className="status-section-heading">
          <h3 className="section-title">Air Quality</h3>
          <span className="section-code">ENV</span>
        </div>
        <div className="status-row">
          <span className="status-label">AQI</span>
          <span className="status-value status-value-large">{aqi}</span>
        </div>
        <div className="status-row">
          <span className="status-label">Status</span>
          <span className={`aqi-tag aqi-${aqiClass}`}>{aqiLabel}</span>
        </div>
        </div>

        <div className="status-divider" />

        <div className="status-section">
        <div className="status-section-heading">
          <h3 className="section-title">Weather</h3>
          <span className="section-code">MET</span>
        </div>
        <div className="status-row">
          <span className="status-label">Current Weather</span>
          <span className="status-value">{capitalize(weatherMode)}</span>
        </div>
        <div className="status-row">
          <span className="status-label">Day / Night State</span>
          <span className="status-value">{capitalize(timeOfDay)}</span>
        </div>
        </div>
      </div>
    </aside>
  )
}
