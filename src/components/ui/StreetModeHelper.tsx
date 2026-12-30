import { useCityStore } from '../../store/useCityStore'

export function StreetModeHelper() {
  const cameraMode = useCityStore((state) => state.cameraMode)

  if (cameraMode === 'overview') {
    return (
      <aside className="street-mode-helper overview-mode-helper" aria-label="Overview controls">
        <span className="street-helper-label">Region navigation</span>
        <div className="street-helper-item"><kbd>Mouse</kbd><span>Orbit</span></div>
        <div className="street-helper-item"><kbd>Scroll</kbd><span>Zoom</span></div>
        <div className="street-helper-item"><kbd>Arrow Keys</kbd><span>Travel</span></div>
        <div className="street-helper-item"><kbd>Shift</kbd><span>Faster</span></div>
      </aside>
    )
  }

  if (cameraMode !== 'street') return null

  return (
    <aside className="street-mode-helper" aria-label="Street mode controls">
      <span className="street-helper-label">Street navigation</span>
      <div className="street-helper-item">
        <kbd>W A S D</kbd>
        <span>Move</span>
      </div>
      <div className="street-helper-item">
        <kbd>Mouse</kbd>
        <span>Look</span>
      </div>
      <div className="street-helper-item">
        <kbd>Shift</kbd>
        <span>Faster</span>
      </div>
    </aside>
  )
}
