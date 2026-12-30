import { createRandom, roads } from './cityPlan'

export interface Car { road: number; lane: number; direction: 1 | -1; offset: number; speed: number; size: [number, number, number]; color: string }

const paints = ['#e9e8e4', '#d2d5d8', '#30363d', '#8c1f26', '#1f4e86', '#6b7278', '#e0a92e', '#f3f3f0', '#2c5f55']

function createFleet() {
  const random = createRandom(5113)
  const cars: Car[] = []
  roads.forEach((road, index) => {
    const length = Math.max(road.w, road.d)
    const half = Math.min(road.w, road.d) / 2
    const lanes = road.lanes === 4 ? [half * 0.28, half * 0.74] : [half * 0.48]
    for (const direction of [1, -1] as const) {
      lanes.forEach((lane, laneIndex) => {
        // One speed per lane keeps cars from driving through each other.
        const speed = 2.3 + random() * 1.1 + (laneIndex === 0 ? 0.8 : 0)
        const count = Math.max(1, Math.round(length / (road.lanes === 4 ? 11 : 13)))
        for (let i = 0; i < count; i += 1) {
          const bus = random() < 0.1
          const van = !bus && random() < 0.16
          cars.push({
            road: index, lane, direction, speed, offset: ((i + random() * 0.55) / count) * length,
            size: bus ? [0.38, 0.42, 1.5] : van ? [0.36, 0.38, 0.9] : [0.32, 0.15, 0.74],
            color: bus ? '#1c8a80' : paints[Math.floor(random() * paints.length)],
          })
        }
      })
    }
  })
  return cars
}

export const fleet = createFleet()
