import { shoreDistance } from './terrain'

/** Single source of truth for the city layout, so roads, buildings, lamps and trees never overlap. */
export interface Rect { x: number; z: number; w: number; d: number }
export interface RoadSegment extends Rect { lanes: 2 | 4 }
export type FacadeStyle = 0 | 1 | 2 | 3 // curtain wall, punched windows, ribbon windows, vertical fins
export interface SkylineBuilding extends Rect { h: number; style: FacadeStyle; color: string; seed: number }

export function createRandom(seed: number) {
  let state = seed
  return () => {
    state = (state * 16807) % 2147483647
    return (state - 1) / 2147483646
  }
}

export const districtSlabs: Rect[] = [
  { x: -25, z: -3, w: 19, d: 30 }, { x: 0, z: -25, w: 42, d: 16 }, { x: 27, z: 0, w: 28, d: 40 },
  { x: 23, z: 29, w: 36, d: 18 }, { x: -20, z: 24, w: 32, d: 14 }, { x: -30, z: -27, w: 22, d: 18 },
  { x: -52, z: 6, w: 25, d: 78 }, { x: -6, z: 48, w: 78, d: 18 }, { x: 3, z: -54, w: 92, d: 13 },
  { x: 27, z: -29, w: 28, d: 19 }, { x: -38, z: 0, w: 10, d: 60 }, { x: -22, z: -41, w: 58, d: 14 },
]

export const satelliteSlab: Rect = { x: 138, z: 9, w: 88, d: 96 }

export const roads: RoadSegment[] = [
  // Inner ring and district streets
  { x: -27, z: -5, w: 24, d: 1.7, lanes: 2 }, { x: 27, z: -5, w: 24, d: 1.7, lanes: 2 },
  { x: -5, z: -27, w: 1.7, d: 24, lanes: 2 }, { x: 5, z: -27, w: 1.7, d: 24, lanes: 2 },
  { x: -25, z: -2, w: 1.7, d: 36, lanes: 2 }, { x: 20, z: 1, w: 1.7, d: 78, lanes: 2 },
  { x: 32, z: -1, w: 1.7, d: 74, lanes: 2 }, { x: -2, z: -20, w: 68, d: 1.7, lanes: 2 },
  { x: -34, z: 14, w: 36, d: 1.7, lanes: 2 },
  { x: -5, z: 31, w: 1.7, d: 32, lanes: 2 }, { x: 5, z: 31, w: 1.7, d: 32, lanes: 2 },
  { x: -27, z: 5, w: 24, d: 1.7, lanes: 2 }, { x: 21, z: 5, w: 12, d: 1.7, lanes: 2 },
  // City boulevards
  { x: -52, z: 3, w: 2.9, d: 78, lanes: 4 }, { x: -8, z: 47, w: 90, d: 2.9, lanes: 4 },
  { x: -4, z: -49, w: 98, d: 2.9, lanes: 4 }, { x: -7, z: 37, w: 90, d: 2.4, lanes: 4 },
  { x: -22, z: -36, w: 62, d: 2.4, lanes: 4 },
  // Second city across the bay
  { x: 138, z: -22, w: 80, d: 3.2, lanes: 4 }, { x: 138, z: 10, w: 80, d: 3.2, lanes: 4 },
  { x: 138, z: 40, w: 80, d: 3.2, lanes: 4 }, { x: 104, z: 9, w: 3.2, d: 90, lanes: 4 },
  { x: 128, z: 9, w: 3.2, d: 90, lanes: 4 }, { x: 151, z: 9, w: 3.2, d: 90, lanes: 4 },
  { x: 174, z: 9, w: 3.2, d: 90, lanes: 4 },
]

export const parks: Rect[] = [
  { x: -35, z: -15, w: 9, d: 7 }, { x: -17, z: -25.5, w: 9, d: 6 }, { x: 12, z: 24, w: 9, d: 5 },
  { x: 36, z: 13, w: 5, d: 9 }, { x: -58, z: 37, w: 9, d: 8 }, { x: -57, z: -2, w: 7, d: 7 },
  { x: -43, z: -44, w: 9, d: 6 }, { x: -12, z: 53, w: 13, d: 6 }, { x: 28, z: 52, w: 10, d: 6 },
  { x: 139, z: 26, w: 19, d: 12 }, { x: -13, z: 9.5, w: 0.1, d: 0.1 },
]

/** Hand-built places that procedural buildings must leave room for. */
const reserved: Rect[] = [
  { x: 0, z: 0, w: 35, d: 35 }, { x: -36, z: 4, w: 8, d: 8 }, { x: -36, z: 11, w: 8, d: 7 },
  { x: -27, z: -24, w: 11, d: 12 }, { x: 1, z: -34, w: 14, d: 9 }, { x: 15, z: -34, w: 10, d: 8 },
  { x: 26, z: -18, w: 10, d: 9 }, { x: 27, z: -30, w: 10, d: 9 }, { x: 18, z: -17, w: 7, d: 7 },
  { x: 36, z: -35, w: 10, d: 7 }, { x: 0, z: 19, w: 90, d: 4.6 }, { x: -18, z: 20.5, w: 18, d: 9 },
  { x: -1, z: 27, w: 15, d: 9 }, { x: 34, z: 28, w: 12, d: 14 }, { x: -4, z: 41, w: 11, d: 8 },
  { x: 38.6, z: 0, w: 7, d: 66 }, { x: -23, z: 15, w: 8, d: 8 }, { x: -29, z: 21.5, w: 5, d: 5 },
  { x: -35, z: -20, w: 7, d: 6 }, { x: 24, z: 12, w: 26, d: 3.6 }, { x: 29, z: 5, w: 28, d: 6 },
  { x: 46, z: -36.5, w: 28, d: 5 },
  // Across the bay
  { x: 139, z: -11, w: 15, d: 15 }, { x: 114, z: 27, w: 17, d: 11 }, { x: 164, z: 27, w: 17, d: 17 },
  { x: 137, z: 45, w: 8, d: 7 }, { x: 135, z: 5, w: 84, d: 6.4 }, { x: 135, z: 19, w: 84, d: 4.6 },
  { x: 150, z: 23, w: 21, d: 7 },
]

export function overlaps(a: Rect, b: Rect, margin = 0) {
  return Math.abs(a.x - b.x) < (a.w + b.w) / 2 + margin && Math.abs(a.z - b.z) < (a.d + b.d) / 2 + margin
}

const stone = ['#d9ccb2', '#e4dfd2', '#c9bda6', '#bfc3c1']
const warm = ['#b0684c', '#c98a62', '#a4553f', '#d3a77c']
const cool = ['#7f9fb3', '#93b0bd', '#6d8fa0', '#86a8a4']
const dark = ['#4c5962', '#3f4a52', '#5b6871']

function pickLook(height: number, random: () => number): { style: FacadeStyle; color: string } {
  const from = (list: string[]) => list[Math.floor(random() * list.length)]
  const roll = random()
  if (height > 13) return roll < 0.6 ? { style: 0, color: from(cool) } : roll < 0.85 ? { style: 3, color: from([...stone, ...dark]) } : { style: 2, color: from(stone) }
  if (height > 7) return roll < 0.3 ? { style: 0, color: from([...cool, ...dark]) } : roll < 0.55 ? { style: 2, color: from(stone) } : roll < 0.75 ? { style: 3, color: from(stone) } : { style: 1, color: from([...warm, ...stone]) }
  return roll < 0.72 ? { style: 1, color: from([...warm, ...stone, ...stone]) } : { style: 2, color: from([...stone, ...dark]) }
}

/** Skyline shape: taller towards downtown and along the waterfront, lower in the garden districts. */
function targetHeight(x: number, z: number, random: () => number) {
  const spread = random()
  if (x > 90) {
    const core = Math.exp(-((x - 138) ** 2 + (z - 2) ** 2) / 900)
    return 3.5 + spread * 5 + core * (8 + spread * 15)
  }
  const downtown = Math.exp(-((x - 14) ** 2 + (z + 4) ** 2) / 620)
  const waterfront = x > 20 ? 0.45 : 0
  const garden = x < -44 ? 0.45 : 1
  return (3 + spread * 4.6) * garden + (downtown + waterfront * 0.6) * (6 + spread * 12) + (random() > 0.93 ? 6 : 0)
}

function generateSkyline() {
  const random = createRandom(7741)
  const placed: SkylineBuilding[] = []
  const fillSlab = (slab: Rect, step: number, density: number) => {
    for (let x = slab.x - slab.w / 2 + step / 2; x < slab.x + slab.w / 2; x += step) {
      for (let z = slab.z - slab.d / 2 + step / 2; z < slab.z + slab.d / 2; z += step) {
        if (random() > density) continue
        const candidate = {
          x: x + (random() - 0.5) * 0.9,
          z: z + (random() - 0.5) * 0.9,
          w: 2.5 + random() * 1.5,
          d: 2.5 + random() * 1.5,
        }
        const land = candidate.x > 90
          || Math.min(...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sz]) => shoreDistance(candidate.x + sx * candidate.w * 0.5, candidate.z + sz * candidate.d * 0.5))) > 0.8
        if (!land) continue
        if (roads.some((road) => overlaps(candidate, road, 0.75))) continue
        if (reserved.some((zone) => overlaps(candidate, zone))) continue
        if (parks.some((park) => overlaps(candidate, park, 0.2))) continue
        if (placed.some((other) => overlaps(candidate, other, 0.7))) continue
        const h = targetHeight(candidate.x, candidate.z, random)
        placed.push({ ...candidate, h, seed: Math.floor(random() * 1000), ...pickLook(h, random) })
      }
    }
  }
  districtSlabs.forEach((slab) => fillSlab(slab, 4.35, 0.94))
  fillSlab(satelliteSlab, 5.1, 0.9)
  return placed
}

export const skyline = generateSkyline()

/** Points at regular intervals beside every road, skipping junctions. */
export function alongRoads(spacing: number, offset: number, stagger: boolean) {
  const points: Array<{ x: number; z: number; rotation: number }> = []
  roads.forEach((road, roadIndex) => {
    const horizontal = road.w > road.d
    const length = horizontal ? road.w : road.d
    const half = (horizontal ? road.d : road.w) / 2 + offset
    let index = 0
    for (let t = -length / 2 + spacing / 2; t < length / 2; t += spacing, index += 1) {
      for (const side of [-1, 1]) {
        if (stagger && (index % 2 === 0) !== (side === 1)) continue
        const x = road.x + (horizontal ? t : side * half)
        const z = road.z + (horizontal ? side * half : t)
        if (roads.some((other, otherIndex) => otherIndex !== roadIndex && overlaps({ x, z, w: 0.3, d: 0.3 }, other, 0.25))) continue
        if (Math.abs(x) < 17.2 && Math.abs(z) < 17.2) continue
        if (x < 90 && shoreDistance(x, z) < 0.4) continue
        points.push({ x, z, rotation: horizontal ? (side > 0 ? Math.PI : 0) : (side > 0 ? -Math.PI / 2 : Math.PI / 2) })
      }
    }
  })
  return points
}

export const isFree = (spot: Rect, margin = 0.35) =>
  !roads.some((road) => overlaps(spot, road, margin))
  && !reserved.some((zone) => overlaps(spot, zone))
  && !skyline.some((building) => overlaps(spot, building, margin))
