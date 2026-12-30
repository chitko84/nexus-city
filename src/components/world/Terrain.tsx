import { useMemo } from 'react'
import * as THREE from 'three'
import { shoreDistance, terrainHeightAt } from '../../world/terrain'

/** Fine spacing near the city and shoreline, wider spacing out in the mountains. */
function axis(min: number, denseMin: number, denseMax: number, max: number) {
  const values: number[] = []
  let step = 1.1
  for (let v = denseMin; v > min; v -= step) { values.unshift(v); step = Math.min(step * 1.05, 4.5) }
  for (let v = denseMin + 1.1; v < denseMax; v += 1.1) values.push(v)
  step = 1.1
  for (let v = denseMax; v < max; v += step) { values.push(v); step = Math.min(step * 1.12, 9) }
  return values
}

/** Colours grass, rock, snow and sand per pixel, so detail stays crisp where the mesh is coarse. */
function createTerrainMaterial() {
  const material = new THREE.MeshStandardMaterial({ roughness: 0.96, envMapIntensity: 0.55 })
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float aShore;\nvarying float vShore;\nvarying vec3 vGround;\nvarying vec3 vUp;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvShore = aShore;\nvGround = position;\nvUp = normal;')
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>
        varying float vShore;
        varying vec3 vGround;
        varying vec3 vUp;
        float gHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float gNoise(vec2 p) {
          vec2 i = floor(p), f = fract(p);
          f = f * f * (3.0 - 2.0 * f);
          return mix(mix(gHash(i), gHash(i + vec2(1, 0)), f.x), mix(gHash(i + vec2(0, 1)), gHash(i + vec2(1, 1)), f.x), f.y);
        }
        float gFbm(vec2 p) { return gNoise(p) * 0.5 + gNoise(p * 2.1 + 5.0) * 0.27 + gNoise(p * 4.3 + 9.0) * 0.15 + gNoise(p * 9.1) * 0.08; }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        float broad = gFbm(vGround.xz * 0.07);
        float fine = gFbm(vGround.xz * 0.42);
        float steep = 1.0 - normalize(vUp).y;
        vec3 ground = mix(vec3(0.085, 0.155, 0.045), vec3(0.20, 0.235, 0.085), smoothstep(0.3, 0.7, broad));
        ground *= 0.8 + fine * 0.45;
        float strata = gFbm(vec2((vGround.x + vGround.z) * 0.1, vGround.y * 0.55));
        vec3 rock = mix(vec3(0.115, 0.108, 0.104), vec3(0.27, 0.25, 0.23), strata * 0.65 + fine * 0.35);
        ground = mix(ground, rock, smoothstep(0.2, 0.34, steep + vGround.y * 0.0045 + (fine - 0.5) * 0.22));
        float snowLine = vGround.y + (broad - 0.5) * 16.0 + (fine - 0.5) * 9.0 - steep * 17.0;
        ground = mix(ground, vec3(0.80, 0.86, 0.94), smoothstep(23.0, 26.0, snowLine));
        ground = mix(vec3(0.52, 0.42, 0.26) * (0.85 + fine * 0.3), ground, smoothstep(0.4, 2.8, vShore + fine));
        diffuseColor.rgb *= ground;`)
  }
  return material
}

function createTerrain() {
  const xs = axis(-420, -70, 58, 110)
  const zs = axis(-420, -66, 72, 110)
  const positions: number[] = []
  const indices: number[] = []
  for (const z of zs) for (const x of xs) positions.push(x, terrainHeightAt(x, z), z)
  const columns = xs.length
  for (let row = 0; row < zs.length - 1; row += 1) {
    for (let column = 0; column < columns - 1; column += 1) {
      const a = row * columns + column
      indices.push(a, a + columns, a + 1, a + 1, a + columns, a + columns + 1)
    }
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()

  const shore: number[] = []
  for (let index = 0; index < positions.length; index += 3) shore.push(THREE.MathUtils.clamp(shoreDistance(positions[index], positions[index + 2]), -5, 20))
  geometry.setAttribute('aShore', new THREE.Float32BufferAttribute(shore, 1))
  return geometry
}

export function Terrain() {
  const geometry = useMemo(() => createTerrain(), [])
  const material = useMemo(() => createTerrainMaterial(), [])
  return <mesh geometry={geometry} material={material} receiveShadow />
}
