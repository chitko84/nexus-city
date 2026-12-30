import type { Quality } from '../store/useCityStore'

/** `?quality=high` or `?quality=balanced` fixes the setting; otherwise it adapts to the device. */
export function requestedQuality(): Quality | null {
  if (typeof window === 'undefined') return null
  const value = new URLSearchParams(window.location.search).get('quality')
  return value === 'high' || value === 'balanced' ? value : null
}

let pinned = requestedQuality() !== null
export const qualityIsPinned = () => pinned
export const pinQuality = () => { pinned = true }

export function initialQuality(): Quality {
  const requested = requestedQuality()
  if (requested) return requested
  return typeof window !== 'undefined' && window.matchMedia('(max-width: 820px)').matches ? 'balanced' : 'high'
}
