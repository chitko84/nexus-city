export type StreetMovement = 'forward' | 'backward' | 'left' | 'right' | 'fast'

export const streetTouchState: Record<StreetMovement, boolean> = {
  forward: false,
  backward: false,
  left: false,
  right: false,
  fast: false,
}

export function setStreetTouchMovement(direction: StreetMovement, pressed: boolean) {
  streetTouchState[direction] = pressed
}

export function resetStreetTouchMovement() {
  for (const direction of Object.keys(streetTouchState) as StreetMovement[]) {
    streetTouchState[direction] = false
  }
}
