import { useCityStore } from '../../store/useCityStore'
import { airQuality } from './airQuality'

export function CityStatus() {
  const demand = useCityStore((state) => state.totalEnergyDemand)
  const gridLoad = useCityStore((state) => state.gridLoad)
  const renewables = useCityStore((state) => state.renewablePercentage)
  const aqi = useCityStore((state) => state.airQualityIndex)
  const air = airQuality(aqi)

  return (
    <aside className="ui-status-panel" aria-label="City status">
      <h2>City status</h2>
      <div className="status-section">
        <div className="status-headline"><span>Energy demand</span><strong>{demand.toFixed(1)}<small>MW</small></strong></div>
        <div className="view-metric"><span>Renewable share</span><strong>{renewables.toFixed(0)}%</strong></div>
      </div>
      <div className="status-section">
        <div className="status-headline"><span>Grid load</span><strong className={gridLoad > 90 ? 'tone-bad' : ''}>{gridLoad.toFixed(0)}<small>%</small></strong></div>
        <div className="view-meter"><span style={{ width: `${Math.min(gridLoad, 100)}%` }} /></div>
      </div>
      <div className="status-section">
        <div className="status-headline"><span>Air quality index</span><strong>{Math.round(aqi)}</strong></div>
        <div className="view-metric"><span>Rating</span><strong className={`tone-${air.tone}`}>{air.label}</strong></div>
      </div>
    </aside>
  )
}
