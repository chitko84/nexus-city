import { useEffect } from 'react'
import { useCityStore } from '../../store/useCityStore'
import { tourStops } from '../../world/tour'
import { Icon } from './Icon'

const STOP_SECONDS = 13

export function TourPanel() {
  const step = useCityStore((state) => state.tourStep)
  const setTourStep = useCityStore((state) => state.setTourStep)
  const active = step !== null

  // Put the city into the state each stop talks about.
  useEffect(() => {
    if (step === null) return
    const stop = tourStops[step]
    const city = useCityStore.getState()
    city.clearSelectedBuilding()
    city.setCameraMode('overview')
    city.setTimeOfDay(stop.time)
    city.setWeatherMode(stop.weather)
    if (stop.event) city.triggerEvent(stop.event)
    else city.clearEvent()
    const timer = window.setTimeout(() => setTourStep(step + 1 < tourStops.length ? step + 1 : null), STOP_SECONDS * 1000)
    return () => window.clearTimeout(timer)
  }, [setTourStep, step])

  // Leave the city calm when the tour ends.
  useEffect(() => {
    if (!active) return
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') setTourStep(null) }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      const city = useCityStore.getState()
      city.clearEvent()
      city.setWeatherMode('sunny')
    }
  }, [active, setTourStep])

  if (step === null) return null
  const stop = tourStops[step]
  return (
    <aside className="ui-tour" aria-live="polite">
      <div className="tour-progress" aria-hidden="true">
        {tourStops.map(({ title }, index) => <span key={title} className={index < step ? 'done' : index === step ? 'current' : ''} style={{ animationDuration: `${STOP_SECONDS}s` }} />)}
      </div>
      <h2>{stop.title}</h2>
      <p>{stop.text}</p>
      <div className="tour-actions">
        <span>{step + 1} of {tourStops.length}</span>
        <button type="button" className="icon-btn" onClick={() => setTourStep(step - 1)} disabled={step === 0} aria-label="Previous stop"><Icon name="left" /></button>
        <button type="button" className="icon-btn" onClick={() => setTourStep(step + 1 < tourStops.length ? step + 1 : null)} aria-label={step + 1 < tourStops.length ? 'Next stop' : 'Finish tour'}><Icon name="right" /></button>
        <button type="button" className="text-btn" onClick={() => setTourStep(null)}>End tour</button>
      </div>
    </aside>
  )
}
