export function airQuality(index: number): { label: string; tone: 'good' | 'warn' | 'bad' } {
  if (index > 150) return { label: 'Unhealthy', tone: 'bad' }
  if (index > 100) return { label: 'Unhealthy for some', tone: 'bad' }
  if (index > 50) return { label: 'Moderate', tone: 'warn' }
  return { label: 'Good', tone: 'good' }
}
