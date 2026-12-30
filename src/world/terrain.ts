import * as THREE from 'three'

const smooth = THREE.MathUtils.smoothstep

function hash(x: number, z: number) {
  const value = Math.sin(x * 127.1 + z * 311.7) * 43758.5453
  return value - Math.floor(value)
}

export function valueNoise(x: number, z: number) {
  const ix = Math.floor(x)
  const iz = Math.floor(z)
  const fx = x - ix
  const fz = z - iz
  const ux = fx * fx * (3 - 2 * fx)
  const uz = fz * fz * (3 - 2 * fz)
  return THREE.MathUtils.lerp(
    THREE.MathUtils.lerp(hash(ix, iz), hash(ix + 1, iz), ux),
    THREE.MathUtils.lerp(hash(ix, iz + 1), hash(ix + 1, iz + 1), ux),
    uz,
  )
}

function ridgedNoise(x: number, z: number) {
  let total = 0
  let amplitude = 0.55
  let frequency = 1
  for (let octave = 0; octave < 5; octave += 1) {
    const ridge = 1 - Math.abs(valueNoise(x * frequency + octave * 17, z * frequency - octave * 9) * 2 - 1)
    total += ridge * ridge * amplitude
    amplitude *= 0.48
    frequency *= 2.07
  }
  return total
}

export const LAND_LEVEL = -0.04
export const WATER_LEVEL = -0.16

/** Distance to the shoreline: positive inland, negative out in the bay. */
export function shoreDistance(x: number, z: number) {
  const wobble = (valueNoise(x * 0.06, z * 0.06) - 0.5) * 7
  let shoreX = 41.4
  if (z < -47.5) shoreX = 51
  if (z < -64) shoreX = 51 + (-64 - z) * 0.45 + wobble
  if (z > 40) shoreX = 41.4 + (z - 40) * 0.2 + wobble * 0.3
  let distance = Math.min(shoreX - x, 67 + wobble - z)
  // The marina canal runs inland from the bay.
  if (x > 7.5 && z > -47.2 && z < -38.8) {
    distance = Math.min(distance, Math.max(z + 38.8, -47.2 - z, 7.5 - x))
  }
  return distance
}

/** Height of the ground. The city itself is flat so streets and buildings sit level. */
export function terrainHeightAt(x: number, z: number) {
  const shore = shoreDistance(x, z)
  if (shore < 0) return LAND_LEVEL - Math.min(4, 0.5 - shore * 0.5)

  const west = Math.max(-68 - x, 0)
  const north = Math.max(-62 - z, 0)
  const outside = Math.hypot(west, north)
  if (outside === 0) return LAND_LEVEL

  const coastal = smooth(shore, 0, 26)
  const hills = valueNoise(x * 0.045, z * 0.045) * 7 * smooth(outside, 2, 34)
  const peaks = ridgedNoise(x * 0.0125 + 3.1, z * 0.0125 + 8.4) * 54 * smooth(outside, 14, 105)
  return LAND_LEVEL + (hills + peaks) * coastal
}
