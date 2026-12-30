import { useState } from 'react'
import { useCityStore, type DashboardView } from '../../store/useCityStore'

export function TopNavigation() {
  const [menuOpen, setMenuOpen] = useState(false)
  const activeView = useCityStore((state) => state.activeView)
  const setActiveView = useCityStore((state) => state.setActiveView)
  const tabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'traffic', label: 'Traffic' },
    { id: 'energy', label: 'Energy' },
    { id: 'environment', label: 'Environment' },
    { id: 'events', label: 'Events' },
  ] satisfies Array<{ id: DashboardView; label: string }>

  return (
    <nav className="ui-nav-bar" aria-label="NEXUS dashboard navigation">
      <div className="nav-brand">
        <span className="brand-mark" aria-hidden="true">
          <span />
          <span />
          <span />
        </span>
        <div className="brand-copy">
          <span className="brand-logo-text">NEXUS</span>
          <span className="brand-phase">3D Smart City Digital Twin • Phase 13</span>
        </div>
        <span className="brand-divider" />
        <span className="brand-subtitle">Smart City Digital Twin</span>
      </div>

      <button
        type="button"
        className="mobile-nav-toggle"
        aria-label="Toggle dashboard navigation"
        aria-expanded={menuOpen}
        aria-controls="nexus-navigation-tabs"
        onClick={() => setMenuOpen((open) => !open)}
      >
        <span aria-hidden="true" />
        <span aria-hidden="true" />
        <span aria-hidden="true" />
      </button>

      <div id="nexus-navigation-tabs" className={`nav-tabs${menuOpen ? ' mobile-open' : ''}`}>
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            className={`nav-tab-btn ${activeView === tab.id ? 'active' : ''}`}
            onClick={() => {
              setActiveView(tab.id)
              setMenuOpen(false)
            }}
            aria-pressed={activeView === tab.id}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="nav-status" aria-label="System status: live">
        <span className="live-dot" />
        <span className="live-text">LIVE</span>
      </div>
    </nav>
  )
}
