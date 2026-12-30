import { useCityStore } from '../../store/useCityStore'

export function EventAlert() {
  const activeEvent = useCityStore((state) => state.activeEvent)
  const clearEvent = useCityStore((state) => state.clearEvent)

  if (!activeEvent) return null

  let title = 'Emergency Alert'
  let description = 'Incident active in city limits.'

  switch (activeEvent) {
    case 'accident':
      title = 'Traffic Accident'
      description = 'Collision reported near Southwest intersection (X=-5, Z=5). Lanes blocked.'
      break
    case 'powerOutage':
      title = 'Power Outage'
      description = 'Substation failure blacked out the West side of the city. Grid load surged.'
      break
    case 'fire':
      title = 'Building Fire'
      description = 'Structural fire active at North Office Tower (b2-1). Emergency alarm triggered.'
      break
    case 'pollutionSpike':
      title = 'Pollution Spike'
      description = 'Industrial emissions leak detected. Air quality degraded to hazardous levels.'
      break
  }

  return (
    <aside className="ui-event-alert" role="alert" aria-live="assertive">
      <span className="alert-signal" aria-hidden="true" />
      <div className="alert-content">
        <div className="alert-header">
          <span className="alert-badge">ACTIVE</span>
          <h2 className="alert-title">{title}</h2>
        </div>
        <p className="alert-description">{description}</p>
      </div>

      <button
        type="button"
        className="alert-resolve-btn"
        onClick={clearEvent}
      >
        Resolve
      </button>
    </aside>
  )
}
