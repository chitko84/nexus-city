import * as THREE from 'three'

function smoothstep(min: number, max: number, value: number) {
  const normalized = THREE.MathUtils.clamp((value - min) / (max - min), 0, 1)
  return normalized * normalized * (3 - 2 * normalized)
}

export function terrainHeightAt(x: number, z: number) {
  const cityDistance = Math.max(Math.abs(x), Math.abs(z))
  const outerBlend = smoothstep(19, 34, cityDistance)
  const rollingHeight =
    Math.sin(x * 0.085) * 0.72 +
    Math.cos(z * 0.105) * 0.54 +
    Math.sin((x + z) * 0.052) * 0.34

  return -0.19 + rollingHeight * outerBlend
}
