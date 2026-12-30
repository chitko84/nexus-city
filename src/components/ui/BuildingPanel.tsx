import { Icon } from './Icon'
import { useCityStore } from '../../store/useCityStore'
import { buildingsData } from '../../data/buildings'

export function BuildingPanel() {
  const selectedBuildingId = useCityStore((state) => state.selectedBuildingId)
  const cameraMode = useCityStore((state) => state.cameraMode)
  const setCameraMode = useCityStore((state) => state.setCameraMode)
  const clearSelectedBuilding = useCityStore((state) => state.clearSelectedBuilding)

  if (!selectedBuildingId) return null

  const building = buildingsData.find((b) => b.id === selectedBuildingId)
  if (!building) return null

  // Capitalize helpers
  const formatText = (text: string) => {
    return text.charAt(0).toUpperCase() + text.slice(1)
  }

  const rows = [
    ['Occupancy', `${building.occupancy} people`],
    ['Energy use', `${building.energyUsage.toFixed(1)} kWh/h`],
    ['CO₂ emissions', `${building.co2Emission.toFixed(1)} kg/h`],
    ['Indoor temperature', `${building.temperature.toFixed(1)} °C`],
  ]

  return (
    <aside className="ui-panel" aria-label={`${building.name} building details`}>
      <div className="ui-panel-header">
        <div>
          <h2>{building.name}</h2>
          <p>{formatText(building.use)}</p>
        </div>
        <button type="button" className="icon-btn" onClick={clearSelectedBuilding} aria-label="Close panel"><Icon name="close" /></button>
      </div>
      {rows.map(([label, value]) => (
        <div className="metric-row" key={label}><span className="metric-label">{label}</span><span className="metric-value">{value}</span></div>
      ))}
      <div className="metric-row">
        <span className="metric-label">Status</span>
        <span className={`metric-value tone-${building.status === 'optimal' ? 'good' : building.status === 'warning' ? 'warn' : 'bad'}`}>{formatText(building.status)}</span>
      </div>
      {cameraMode !== 'buildingFocus' && <button type="button" className="text-btn" onClick={() => setCameraMode('buildingFocus')}>Fly to building</button>}
    </aside>
  )
}
