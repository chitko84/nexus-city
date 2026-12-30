import { useCityStore } from '../../store/useCityStore'
import { buildingsData } from '../../data/buildings'

export function BuildingPanel() {
  const selectedBuildingId = useCityStore((state) => state.selectedBuildingId)
  const clearSelectedBuilding = useCityStore((state) => state.clearSelectedBuilding)

  if (!selectedBuildingId) return null

  const building = buildingsData.find((b) => b.id === selectedBuildingId)
  if (!building) return null

  // Capitalize helpers
  const formatText = (text: string) => {
    return text.charAt(0).toUpperCase() + text.slice(1)
  }

  return (
    <aside className="ui-panel" aria-label={`${building.name} building details`}>
      <div className="ui-panel-header">
        <div>
          <span className="panel-kicker">Building intelligence</span>
          <h2 className="ui-panel-title">{building.name}</h2>
          <span className="asset-id">Asset {building.id.toUpperCase()} · Selected</span>
        </div>
        <button
          type="button"
          className="ui-close-btn"
          onClick={clearSelectedBuilding}
          aria-label="Close panel"
        >
          &times;
        </button>
      </div>

      <div className="ui-panel-body">
        <div className="building-summary">
          <span className="building-summary-label">Live systems profile</span>
          <span className={`status-badge status-${building.status}`}>
            {formatText(building.status)}
          </span>
        </div>
        <div className="metric-row">
          <span className="metric-label">Use Type</span>
          <span className="metric-value">{formatText(building.use)}</span>
        </div>

        <div className="metric-row">
          <span className="metric-label">Structure Style</span>
          <span className="metric-value">{formatText(building.type)}</span>
        </div>

        <div className="metric-row">
          <span className="metric-label">Occupancy</span>
          <span className="metric-value">{building.occupancy} people</span>
        </div>

        <div className="metric-row">
          <span className="metric-label">Energy Usage</span>
          <span className="metric-value">{building.energyUsage.toFixed(1)} kWh/h</span>
        </div>

        <div className="metric-row">
          <span className="metric-label">CO₂ Emissions</span>
          <span className="metric-value">{building.co2Emission.toFixed(1)} kg/h</span>
        </div>

        <div className="metric-row">
          <span className="metric-label">Indoor Temperature</span>
          <span className="metric-value">{building.temperature.toFixed(1)} °C</span>
        </div>

        <div className="metric-row border-top">
          <span className="metric-label">System Status</span>
          <span className={`status-badge status-${building.status}`}>
            {formatText(building.status)}
          </span>
        </div>
      </div>
    </aside>
  )
}
