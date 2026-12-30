import type { FacadeStyle } from './cityPlan'
import { createRandom } from './cityPlan'

export interface MassBox { x: number; y: number; z: number; w: number; h: number; d: number; style: FacadeStyle | 4 }
export interface Massing { volumes: MassBox[]; details: MassBox[]; crowns: MassBox[]; beacons: Array<[number, number, number]> }

/** Turns a footprint and height into a believable building: podium, setbacks, crown, roof plant and mast. */
export function createMassing(w: number, h: number, d: number, style: FacadeStyle, seed: number, landmark = false): Massing {
  const random = createRandom(seed * 131 + 977)
  const result: Massing = { volumes: [], details: [], crowns: [], beacons: [] }
  let top = 0
  let width = w
  let depth = d
  const addTier = (height: number, scaleW: number, scaleD: number, tierStyle: FacadeStyle = style, x = 0, z = 0) => {
    width = w * scaleW
    depth = d * scaleD
    result.volumes.push({ x, y: top + height / 2, z, w: width, h: height, d: depth, style: tierStyle })
    top += height
    result.details.push({ x, y: top + 0.03, z, w: width + 0.08, h: 0.09, d: depth + 0.08, style: 4 })
  }

  if (landmark) {
    addTier(h * 0.06, 1, 1, 2)
    addTier(h * 0.4, 0.8, 0.8)
    addTier(h * 0.24, 0.66, 0.66)
    addTier(h * 0.16, 0.5, 0.5)
    addTier(h * 0.08, 0.34, 0.34)
  } else if (h > 13) {
    addTier(h * 0.1, 1, 1, 2)
    if (random() < 0.5) {
      addTier(h * 0.56, 0.82, 0.82)
      addTier(h * 0.24, 0.62, 0.66)
    } else {
      // Twin offset slabs
      addTier(h * 0.6, 0.84, 0.84)
      addTier(h * 0.28, 0.5, 0.84, style, w * 0.15 * (random() < 0.5 ? 1 : -1))
    }
  } else if (h > 7) {
    addTier(h * 0.72, 1, 1)
    addTier(h * 0.28, 0.7, 0.74, style, w * 0.08 * (random() - 0.5))
  } else {
    addTier(h, 1, 1)
    if (random() < 0.55) addTier(0.55, 0.48, 0.52, 1, w * 0.15 * (random() - 0.5), d * 0.15 * (random() - 0.5))
  }

  // Roof plant
  const units = h > 7 ? 3 : 2
  for (let index = 0; index < units; index += 1) {
    const size = 0.22 + random() * 0.3
    const height = 0.14 + random() * 0.22
    result.details.push({
      x: (random() - 0.5) * width * 0.55, y: top + height / 2 + 0.07, z: (random() - 0.5) * depth * 0.55,
      w: size, h: height, d: size * (0.7 + random() * 0.8), style: 4,
    })
  }

  if (h > 11 || landmark) {
    result.crowns.push({ x: 0, y: top - 0.12, z: 0, w: width + 0.05, h: 0.1, d: depth + 0.05, style: 4 })
    const last = result.volumes[result.volumes.length - 1]
    result.crowns[0].x = last.x
    result.crowns[0].z = last.z
    const mast = landmark ? h * 0.18 : 0.9 + random() * 1.8
    result.details.push({ x: last.x, y: top + mast / 2, z: last.z, w: 0.07, h: mast, d: 0.07, style: 4 })
    if (landmark) result.details.push({ x: last.x, y: top + mast * 0.25, z: last.z, w: 0.2, h: mast * 0.5, d: 0.2, style: 4 })
    result.beacons.push([last.x, top + mast + 0.06, last.z])
  }
  return result
}
