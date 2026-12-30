import { useCityStore, type DashboardView } from '../../store/useCityStore'
import { pinQuality } from '../../world/quality'
import { Icon } from './Icon'

const tabs: Array<{ id: DashboardView; label: string }> = [
  { id: 'overview', label: 'Overview' },
  { id: 'traffic', label: 'Traffic' },
  { id: 'energy', label: 'Energy' },
  { id: 'environment', label: 'Environment' },
  { id: 'events', label: 'Incidents' },
]

export function TopNavigation({ onHide }: { onHide: () => void }) {
  const activeView = useCityStore((state) => state.activeView)
  const setActiveView = useCityStore((state) => state.setActiveView)
  const tourStep = useCityStore((state) => state.tourStep)
  const setTourStep = useCityStore((state) => state.setTourStep)
  const quality = useCityStore((state) => state.quality)
  const setQuality = useCityStore((state) => state.setQuality)

  return (
    <header className="ui-nav-bar">
      <div className="nav-brand">
        <span className="brand-mark" aria-hidden="true"><i /><i /><i /></span>
        <h1>NEXUS <span>Smart city digital twin</span></h1>
      </div>

      <nav className="nav-tabs" aria-label="Dashboards">
        {tabs.map((tab) => (
          <button key={tab.id} type="button" className="nav-tab-btn" onClick={() => setActiveView(tab.id)} aria-pressed={activeView === tab.id}>
            {tab.label}
          </button>
        ))}
      </nav>

      <div className="nav-actions">
        <button
          type="button"
          className="text-btn quality-btn"
          title="High adds glow and sharper shadows. Balanced is smoother on slower devices."
          onClick={() => {
            pinQuality()
            setQuality(quality === 'high' ? 'balanced' : 'high')
          }}
        >
          Graphics: {quality === 'high' ? 'High' : 'Balanced'}
        </button>
        <button type="button" className="icon-btn" onClick={onHide} aria-label="Hide interface" title="Hide interface (H)"><Icon name="eye" /></button>
        <button type="button" className="primary-btn" onClick={() => setTourStep(tourStep === null ? 0 : null)}>
          {tourStep === null ? 'Take the tour' : 'End tour'}
        </button>
      </div>
    </header>
  )
}
