import { useCityStore } from '../../store/useCityStore'

const help = {
  overview: [['Drag', 'orbit'], ['Scroll', 'zoom'], ['Arrows', 'travel'], ['Click a tower', 'inspect']],
  street: [['W A S D', 'move'], ['Drag', 'look'], ['Shift', 'faster']],
  buildingFocus: [['Drag', 'orbit'], ['Scroll', 'zoom']],
} as const

export function StreetModeHelper() {
  const cameraMode = useCityStore((state) => state.cameraMode)
  const touring = useCityStore((state) => state.tourStep !== null)
  if (touring) return null
  return (
    <aside className="control-hints" aria-label="Camera controls">
      {help[cameraMode].map(([key, action]) => <span key={key}><kbd>{key}</kbd> {action}</span>)}
    </aside>
  )
}
