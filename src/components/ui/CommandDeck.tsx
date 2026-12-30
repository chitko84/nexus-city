import { useCityStore } from '../../store/useCityStore'

export function CommandDeck() {
  const isSimulationRunning = useCityStore((state) => state.isSimulationRunning)
  const simulationSpeed = useCityStore((state) => state.simulationSpeed)
  const toggleSimulation = useCityStore((state) => state.toggleSimulation)
  const setSimulationSpeed = useCityStore((state) => state.setSimulationSpeed)

  const weatherMode = useCityStore((state) => state.weatherMode)
  const timeOfDay = useCityStore((state) => state.timeOfDay)
  const setWeatherMode = useCityStore((state) => state.setWeatherMode)
  const setTimeOfDay = useCityStore((state) => state.setTimeOfDay)

  const activeEvent = useCityStore((state) => state.activeEvent)
  const triggerEvent = useCityStore((state) => state.triggerEvent)
  const clearEvent = useCityStore((state) => state.clearEvent)
  const cameraMode = useCityStore((state) => state.cameraMode)
  const setCameraMode = useCityStore((state) => state.setCameraMode)
  const selectedBuildingId = useCityStore((state) => state.selectedBuildingId)
  const activeView = useCityStore((state) => state.activeView)
  const setActiveView = useCityStore((state) => state.setActiveView)

  const speeds = [0.5, 1, 5, 20]
  const weatherModes: ('sunny' | 'rain' | 'fog')[] = ['sunny', 'rain', 'fog']
  const timeModes: ('day' | 'night')[] = ['day', 'night']
  const events: { id: 'accident' | 'powerOutage' | 'fire' | 'pollutionSpike'; label: string }[] = [
    { id: 'accident', label: 'Accident' },
    { id: 'powerOutage', label: 'Power Outage' },
    { id: 'fire', label: 'Fire' },
    { id: 'pollutionSpike', label: 'Pollution Spike' },
  ]
  const cameraModes = [
    { id: 'overview', label: 'Overview' },
    { id: 'buildingFocus', label: 'Building Focus' },
    { id: 'street', label: 'Street Mode' },
  ] as const

  const capitalize = (str: string) => str.charAt(0).toUpperCase() + str.slice(1)

  return (
    <section className={`ui-command-deck view-${activeView}`} aria-label="Simulation command center">
      <div className="deck-rail" aria-hidden="true">
        <span>Command Center</span>
        <span className="deck-rail-line" />
        <span>SYS.12</span>
      </div>

      <div className="deck-section">
        <h3 className="deck-section-title">Simulation</h3>
        <div className="deck-controls-row">
          <button
            type="button"
            className={`deck-btn play-pause-btn ${isSimulationRunning ? 'running' : 'paused'}`}
            onClick={toggleSimulation}
            aria-pressed={!isSimulationRunning}
          >
            <span className="control-state-icon" aria-hidden="true">
              {isSimulationRunning ? 'Ⅱ' : '▶'}
            </span>
            {isSimulationRunning ? 'Pause' : 'Play'}
          </button>
          <div className="deck-divider-v" />
          <div className="deck-btn-group">
            {speeds.map((speed) => (
              <button
                key={speed}
                type="button"
                className={`deck-btn speed-btn ${simulationSpeed === speed ? 'active' : ''}`}
                onClick={() => setSimulationSpeed(speed)}
                aria-pressed={simulationSpeed === speed}
              >
                {speed}x
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="deck-section">
        <h3 className="deck-section-title">Weather</h3>
        <div className="deck-controls-row">
          <div className="deck-btn-group">
            {weatherModes.map((mode) => (
              <button
                key={mode}
                type="button"
                className={`deck-btn weather-btn ${weatherMode === mode ? 'active' : ''}`}
                onClick={() => {
                  setWeatherMode(mode)
                  setActiveView('environment')
                }}
                aria-pressed={weatherMode === mode}
              >
                {capitalize(mode)}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="deck-section">
        <h3 className="deck-section-title">Time</h3>
        <div className="deck-controls-row">
          <div className="deck-btn-group">
            {timeModes.map((time) => (
              <button
                key={time}
                type="button"
                className={`deck-btn time-btn ${timeOfDay === time ? 'active' : ''}`}
                onClick={() => {
                  setTimeOfDay(time)
                  setActiveView('environment')
                }}
                aria-pressed={timeOfDay === time}
              >
                {capitalize(time)}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="deck-section camera-section">
        <h3 className="deck-section-title">Camera</h3>
        <div className="deck-controls-row">
          <div className="deck-btn-group">
            {cameraModes.map((mode) => {
              const focusDisabled = mode.id === 'buildingFocus' && !selectedBuildingId

              return (
                <button
                  key={mode.id}
                  type="button"
                  className={`deck-btn camera-btn ${cameraMode === mode.id ? 'active' : ''}`}
                  onClick={() => setCameraMode(mode.id)}
                  disabled={focusDisabled}
                  aria-pressed={cameraMode === mode.id}
                  title={focusDisabled ? 'Select a building to enable Building Focus' : mode.label}
                >
                  {mode.label}
                </button>
              )
            })}
          </div>
          {!selectedBuildingId && (
            <span className="camera-selection-hint">Select a building to focus</span>
          )}
        </div>
      </div>

      <div className="deck-section event-section">
        <h3 className="deck-section-title">Events</h3>
        <div className="deck-controls-row">
          <div className="deck-btn-group">
            {events.map((evt) => (
              <button
                key={evt.id}
                type="button"
                className={`deck-btn event-btn ${activeEvent === evt.id ? 'active' : ''}`}
                onClick={() => {
                  triggerEvent(evt.id)
                  setActiveView('events')
                }}
                aria-pressed={activeEvent === evt.id}
              >
                {evt.label}
              </button>
            ))}
          </div>
          {activeEvent && (
            <>
              <div className="deck-divider-v" />
              <button
                type="button"
                className="deck-btn resolve-btn"
                onClick={clearEvent}
              >
                Clear Event
              </button>
            </>
          )}
        </div>
      </div>
    </section>
  )
}
