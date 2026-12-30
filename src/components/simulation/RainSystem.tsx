import { useEffect, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useCityStore } from '../../store/useCityStore'
import { createRandom } from '../../world/cityPlan'

const DROPS = 5200
const BOX = new THREE.Vector3(70, 46, 70)

const vertexShader = /* glsl */ `
  attribute vec4 aDrop; // start position, fall speed
  uniform float uTime;
  uniform vec3 uCentre, uBox;
  varying float vAlpha;
  void main() {
    vec3 fall = vec3(0.10, -1.0, 0.05);
    vec3 drop = aDrop.xyz * uBox + fall * uTime * aDrop.w;
    // Wrap the volume around the camera so rain is always in view.
    vec3 local = mod(drop - uCentre + uBox * 0.5, uBox) - uBox * 0.5;
    vec3 world = uCentre + local + fall * position.y * 0.85;
    vAlpha = (1.0 - smoothstep(uBox.x * 0.25, uBox.x * 0.5, length(local))) * (0.35 + position.y * 0.65);
    gl_Position = projectionMatrix * viewMatrix * vec4(world, 1.0);
  }
`
const fragmentShader = /* glsl */ `
  varying float vAlpha;
  uniform vec3 uColor;
  void main() { gl_FragColor = vec4(uColor, vAlpha * 0.34); }
`

export function RainSystem() {
  const raining = useCityStore((state) => state.weatherMode === 'rain')

  const { geometry, material } = useMemo(() => {
    const random = createRandom(4211)
    const positions = new Float32Array(DROPS * 6)
    const drops = new Float32Array(DROPS * 8)
    for (let i = 0; i < DROPS; i += 1) {
      positions[i * 6 + 4] = 1
      const drop = [random(), random(), random(), 24 + random() * 12]
      drops.set(drop, i * 8)
      drops.set(drop, i * 8 + 4)
    }
    const lines = new THREE.BufferGeometry()
    lines.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    lines.setAttribute('aDrop', new THREE.BufferAttribute(drops, 4))
    return {
      geometry: lines,
      material: new THREE.ShaderMaterial({
        vertexShader, fragmentShader, transparent: true, depthWrite: false,
        uniforms: { uTime: { value: 0 }, uCentre: { value: new THREE.Vector3() }, uBox: { value: BOX }, uColor: { value: new THREE.Color('#d3e0ec') } },
      }),
    }
  }, [])
  useEffect(() => () => { geometry.dispose(); material.dispose() }, [geometry, material])

  useFrame(({ camera }, delta) => {
    if (!raining) return
    const { isSimulationRunning, simulationSpeed } = useCityStore.getState()
    if (isSimulationRunning) material.uniforms.uTime.value += delta * Math.min(Math.max(simulationSpeed, 0.5), 1.5)
    ;(material.uniforms.uCentre.value as THREE.Vector3).copy(camera.position)
  })

  return <lineSegments geometry={geometry} material={material} visible={raining} frustumCulled={false} />
}
