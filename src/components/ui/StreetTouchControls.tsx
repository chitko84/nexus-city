import type { PointerEvent as ReactPointerEvent } from 'react'
import { useCityStore } from '../../store/useCityStore'
import {
  resetStreetTouchMovement,
  setStreetTouchMovement,
  type StreetMovement,
} from '../../controls/streetInput'

const directions: Array<{ direction: StreetMovement; label: string; className: string }> = [
  { direction: 'forward', label: 'Forward', className: 'touch-forward' },
  { direction: 'left', label: 'Left', className: 'touch-left' },
  { direction: 'backward', label: 'Backward', className: 'touch-backward' },
  { direction: 'right', label: 'Right', className: 'touch-right' },
]

export function StreetTouchControls() {
  const cameraMode = useCityStore((state) => state.cameraMode)

  if (cameraMode !== 'street') return null

  const setMovement = (
    event: ReactPointerEvent<HTMLButtonElement>,
    direction: StreetMovement,
    pressed: boolean,
  ) => {
    event.preventDefault()
    event.stopPropagation()
    if (pressed) event.currentTarget.setPointerCapture(event.pointerId)
    setStreetTouchMovement(direction, pressed)
  }

  return (
    <section
      className="street-touch-controls"
      aria-label="Street Mode touch controls"
      onPointerLeave={resetStreetTouchMovement}
      onContextMenu={(event) => event.preventDefault()}
    >
      <span className="touch-look-hint">Drag city to look</span>
      <div className="touch-direction-pad">
        {directions.map(({ direction, label, className }) => (
          <button
            key={direction}
            type="button"
            className={`touch-move-btn ${className}`}
            aria-label={label}
            onPointerDown={(event) => setMovement(event, direction, true)}
            onPointerUp={(event) => setMovement(event, direction, false)}
            onPointerCancel={(event) => setMovement(event, direction, false)}
          >
            <span aria-hidden="true">
              {direction === 'forward' ? '↑' : direction === 'backward' ? '↓' : direction === 'left' ? '←' : '→'}
            </span>
          </button>
        ))}
        <span className="touch-pad-center" aria-hidden="true" />
      </div>
      <button
        type="button"
        className="touch-boost-btn"
        onPointerDown={(event) => setMovement(event, 'fast', true)}
        onPointerUp={(event) => setMovement(event, 'fast', false)}
        onPointerCancel={(event) => setMovement(event, 'fast', false)}
      >
        Boost
      </button>
    </section>
  )
}
