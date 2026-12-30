import { Icon } from './Icon'
import { useCityStore } from '../../store/useCityStore'

export function EventAlert() {
  const activeEvent = useCityStore((state) => state.activeEvent)
  const clearEvent = useCityStore((state) => state.clearEvent)

  if (!activeEvent) return null

  let title = 'Incident'
  let description = 'Incident active in city limits.'

  switch (activeEvent) {
    case 'accident':
      title = 'Traffic accident'
      description = 'Collision at the southwest junction. Lanes are blocked.'
      break
    case 'powerOutage':
      title = 'Power outage'
      description = 'A substation failure has blacked out the west side.'
      break
    case 'fire':
      title = 'Building fire'
      description = 'The North Office Tower is on fire.'
      break
    case 'pollutionSpike':
      title = 'Pollution spike'
      description = 'An industrial leak has pushed air quality to unhealthy levels.'
      break
  }

  return (
    <aside className="ui-event-alert" role="alert">
      <Icon name="alert" />
      <div>
        <h2>{title}</h2>
        <p>{description}</p>
      </div>
      <button type="button" className="text-btn" onClick={clearEvent}>Resolve</button>
    </aside>
  )
}
