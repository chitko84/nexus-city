import { useEffect, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useCityStore } from '../../store/useCityStore'
import { atmosphereFor } from '../../world/atmosphere'
import { WATER_LEVEL } from '../../world/terrain'

const waves = /* glsl */ `
  varying vec3 vWaterWorld;
  uniform float uWaterTime, uChop;
  vec2 waveSlope(vec2 p, vec2 dir, float frequency, float speed) {
    return dir * cos(dot(p, dir) * frequency + uWaterTime * speed);
  }
  float rippleHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float ripple(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(rippleHash(i), rippleHash(i + vec2(1, 0)), f.x), mix(rippleHash(i + vec2(0, 1)), rippleHash(i + vec2(1, 1)), f.x), f.y);
  }
  vec2 rippleSlope(vec2 p) {
    float c = ripple(p);
    return vec2(ripple(p + vec2(0.15, 0.0)) - c, ripple(p + vec2(0.0, 0.15)) - c) / 0.15;
  }
`

export function Water() {
  const timeOfDay = useCityStore((state) => state.timeOfDay)
  const weatherMode = useCityStore((state) => state.weatherMode)
  const waterColor = atmosphereFor(timeOfDay, weatherMode, false).water

  const { material, uniforms } = useMemo(() => {
    const own = { uWaterTime: { value: 0 }, uChop: { value: 1 } }
    const water = new THREE.MeshStandardMaterial({ roughness: 0.1, metalness: 0.35, envMapIntensity: 1.25 })
    water.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, own)
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vWaterWorld;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvWaterWorld = (modelMatrix * vec4(position, 1.0)).xyz;')
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', `#include <common>\n${waves}`)
        .replace('#include <normal_fragment_maps>', /* glsl */ `
          vec2 p = vWaterWorld.xz;
          vec2 slope = waveSlope(p, normalize(vec2(0.9, 0.4)), 0.42, 0.9) * 0.018;
          slope += waveSlope(p, normalize(vec2(-0.3, 1.0)), 0.75, 1.2) * 0.014;
          slope += rippleSlope(p * 0.55 + uWaterTime * vec2(0.22, 0.13)) * 0.055;
          slope += rippleSlope(p * 1.7 - uWaterTime * vec2(0.3, 0.42)) * 0.045;
          float distanceFade = 1.0 / (1.0 + length(vViewPosition) * 0.011);
          vec3 waveNormal = normalize(vec3(-slope.x * uChop * distanceFade, 1.0, -slope.y * uChop * distanceFade));
          normal = normalize((viewMatrix * vec4(waveNormal, 0.0)).xyz);`)
    }
    return { material: water, uniforms: own }
  }, [])

  useEffect(() => () => material.dispose(), [material])

  useFrame((_, delta) => {
    const { isSimulationRunning, simulationSpeed } = useCityStore.getState()
    if (isSimulationRunning) uniforms.uWaterTime.value += delta * Math.min(simulationSpeed, 2)
    uniforms.uChop.value = THREE.MathUtils.lerp(uniforms.uChop.value, weatherMode === 'rain' ? 1.9 : 1, Math.min(1, delta * 2))
    material.color.lerp(target.set(waterColor), Math.min(1, delta * 2.6))
  })

  return (
    <mesh material={material} position={[240, WATER_LEVEL, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[2200, 2200]} />
    </mesh>
  )
}

const target = new THREE.Color('#0f4f63')
