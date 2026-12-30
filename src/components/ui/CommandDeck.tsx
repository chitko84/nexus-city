import { useEffect, useRef, useState } from 'react'
import { useCityStore, type TimeOfDay, type WeatherMode } from '../../store/useCityStore'
import { Icon, type IconName } from './Icon'

const speeds = [0.5, 1, 5, 20]
const weatherModes: Array<{ id: WeatherMode; label: string; icon: IconName }> = [
  { id: 'sunny', label: 'Sunny', icon: 'sun' },
  { id: 'rain', label: 'Rain', icon: 'rain' },
  { id: 'fog', label: 'Fog', icon: 'fog' },
]
const timeModes: Array<{ id: TimeOfDay; label: string; icon: IconName }> = [
  { id: 'day', label: 'Day', icon: 'sun' },
  { id: 'sunset', label: 'Sunset', icon: 'sunset' },
  { id: 'night', label: 'Night', icon: 'moon' },
]
const cameraModes: Array<{ id: 'overview' | 'buildingFocus' | 'street'; label: string; icon: IconName }> = [
  { id: 'overview', label: 'Overview', icon: 'city' },
  { id: 'buildingFocus', label: 'Focus', icon: 'focus' },
  { id: 'street', label: 'Street', icon: 'walk' },
]
const events = [
  { id: 'accident', label: 'Traffic accident' },
  { id: 'powerOutage', label: 'Power outage' },
  { id: 'fire', label: 'Building fire' },
  { id: 'pollutionSpike', label: 'Pollution spike' },
] as const

export function CommandDeck() {
  const state = useCityStore()
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!menuOpen) return
    const close = (event: PointerEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) setMenuOpen(false)
    }
    const escape = (event: KeyboardEvent) => { if (event.key === 'Escape') setMenuOpen(false) }
    window.addEventListener('pointerdown', close)
    window.addEventListener('keydown', escape)
    return () => {
      window.removeEventListener('pointerdown', close)
      window.removeEventListener('keydown', escape)
    }
  }, [menuOpen])

  return (
    <section className="ui-command-deck" aria-label="City controls">
      <div className="deck-group" role="group" aria-label="Simulation speed">
        <button type="button" className="deck-btn" onClick={state.toggleSimulation} aria-label={state.isSimulationRunning ? 'Pause simulation' : 'Play simulation'}>
          <Icon name={state.isSimulationRunning ? 'pause' : 'play'} />
        </button>
        {speeds.map((speed) => (
          <button key={speed} type="button" className="deck-btn speed-btn" aria-pressed={state.simulationSpeed === speed} onClick={() => state.setSimulationSpeed(speed)}>
            {speed}×
          </button>
        ))}
      </div>

      <div className="deck-group" role="group" aria-label="Time of day">
        {timeModes.map(({ id, label, icon }) => (
          <button key={id} type="button" className="deck-btn" aria-pressed={state.timeOfDay === id} onClick={() => state.setTimeOfDay(id)} title={label}>
            <Icon name={icon} /><span>{label}</span>
          </button>
        ))}
      </div>

      <div className="deck-group" role="group" aria-label="Weather">
        {weatherModes.map(({ id, label, icon }) => (
          <button key={id} type="button" className="deck-btn" aria-pressed={state.weatherMode === id} onClick={() => state.setWeatherMode(id)} title={label}>
            <Icon name={icon} /><span>{label}</span>
          </button>
        ))}
      </div>

      <div className="deck-group" role="group" aria-label="Camera">
        {cameraModes.map(({ id, label, icon }) => {
          const unavailable = id === 'buildingFocus' && !state.selectedBuildingId
          return (
            <button
              key={id}
              type="button"
              className="deck-btn"
              aria-pressed={state.cameraMode === id}
              disabled={unavailable}
              title={unavailable ? 'Select a building in the centre first' : label}
              onClick={() => {
                state.setTourStep(null)
                state.setCameraMode(id)
              }}
            >
              <Icon name={icon} /><span>{label}</span>
            </button>
          )
        })}
      </div>

      <div className="deck-group deck-incidents" ref={menuRef}>
        <button type="button" className={`deck-btn${state.activeEvent ? ' alerting' : ''}`} aria-expanded={menuOpen} aria-haspopup="true" onClick={() => setMenuOpen((open) => !open)} title="Incidents">
          <Icon name="alert" /><span>Incidents</span>
        </button>
        {menuOpen && (
          <div className="deck-menu">
            {events.map(({ id, label }) => (
              <button
                key={id}
                type="button"
                aria-pressed={state.activeEvent === id}
                onClick={() => {
                  if (state.activeEvent === id) state.clearEvent()
                  else state.triggerEvent(id)
                  setMenuOpen(false)
                }}
              >
                {label}<small>{state.activeEvent === id ? 'Resolve' : 'Trigger'}</small>
              </button>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
