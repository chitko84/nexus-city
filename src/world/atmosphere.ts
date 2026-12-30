import type { TimeOfDay, WeatherMode } from '../store/useCityStore'

export interface AtmospherePreset {
  sunDirection: [number, number, number]
  sunColor: string
  sunIntensity: number
  skyFill: string
  groundFill: string
  fillIntensity: number
  zenith: string
  horizon: string
  glow: string
  glowStrength: number
  environment: number
  fogNear: number
  fogFar: number
  lights: number
  stars: number
  exposure: number
  water: string
}

const clear: Record<TimeOfDay, AtmospherePreset> = {
  day: {
    sunDirection: [0.8, 0.62, -0.12], sunColor: '#ffeccb', sunIntensity: 4,
    skyFill: '#b9d8f5', groundFill: '#8d8a78', fillIntensity: 0.45,
    zenith: '#2a68b4', horizon: '#c4dcea', glow: '#fff3da', glowStrength: 0.5,
    environment: 0.6, fogNear: 120, fogFar: 620, lights: 0, stars: 0, exposure: 0.92, water: '#0f4f63',
  },
  sunset: {
    sunDirection: [-0.86, 0.23, 0.3], sunColor: '#ffb070', sunIntensity: 3.1,
    skyFill: '#8ea6e0', groundFill: '#6f6070', fillIntensity: 0.95,
    zenith: '#3450a0', horizon: '#dca49a', glow: '#ff9a4a', glowStrength: 1.35,
    environment: 0.75, fogNear: 100, fogFar: 560, lights: 0.55, stars: 0.12, exposure: 0.95, water: '#2a5878',
  },
  night: {
    sunDirection: [0.52, 0.62, -0.34], sunColor: '#9db9f0', sunIntensity: 0.75,
    skyFill: '#4a66a4', groundFill: '#1d2130', fillIntensity: 1.35,
    zenith: '#050a1c', horizon: '#26345c', glow: '#6d83c0', glowStrength: 0.22,
    environment: 0.6, fogNear: 90, fogFar: 520, lights: 1, stars: 1, exposure: 1.15, water: '#1f4a70',
  },
}

const overcast: Record<TimeOfDay, [zenith: string, horizon: string, fill: string]> = {
  day: ['#66757f', '#a3b0b6', '#c5d0d6'],
  sunset: ['#4d4c60', '#a5857d', '#b49a9a'],
  night: ['#0a101c', '#1f2a3e', '#5b6d90'],
}

export function atmosphereFor(time: TimeOfDay, weather: WeatherMode, polluted: boolean): AtmospherePreset {
  const base = { ...clear[time] }
  if (weather !== 'sunny') {
    const [zenith, horizon, fill] = overcast[time]
    const fog = weather === 'fog'
    Object.assign(base, {
      zenith: fog ? horizon : zenith, horizon, skyFill: fill,
      sunIntensity: base.sunIntensity * (fog ? 0.22 : 0.18), fillIntensity: base.fillIntensity * 1.7,
      glowStrength: base.glowStrength * 0.15, stars: 0,
      fogNear: fog ? 12 : 40, fogFar: fog ? 175 : 330,
      lights: Math.max(base.lights, time === 'day' ? (fog ? 0.3 : 0.38) : base.lights),
    })
  }
  if (polluted) {
    Object.assign(base, { fogNear: 10, fogFar: Math.min(base.fogFar, 210) })
    if (time === 'day') Object.assign(base, { horizon: '#b9a36c', zenith: '#7f7f60' })
    else base.horizon = time === 'night' ? '#4a4430' : '#a8744c'
  }
  return base
}
