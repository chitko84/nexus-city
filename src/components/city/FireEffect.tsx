import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useCityStore } from '../../store/useCityStore'

const FLAMES = 150
const SMOKE = 60

export function FireEffect({ y, spread }: { y: number; spread: number }) {
  // Overlapping additive flames need the high-quality HDR pass; without it they clip to white.
  const glowing = useCityStore((state) => state.quality === 'high')
  const flameRef = useRef<THREE.InstancedMesh>(null)
  const smokeRef = useRef<THREE.InstancedMesh>(null)
  const lightRef = useRef<THREE.PointLight>(null)
  const time = useRef(0)
  const dummy = useMemo(() => new THREE.Object3D(), [])
  const color = useMemo(() => new THREE.Color(), [])

  useFrame((_, delta) => {
    const { isSimulationRunning, simulationSpeed } = useCityStore.getState()
    if (isSimulationRunning) time.current += Math.min(delta, 0.1) * Math.min(simulationSpeed, 3)
    const flames = flameRef.current
    const smoke = smokeRef.current
    if (!flames || !smoke) return
    for (let i = 0; i < FLAMES; i += 1) {
      const life = (time.current * (0.7 + (i % 5) * 0.09) + i / FLAMES) % 1
      const angle = i * 2.4
      const radius = spread * Math.sqrt(((i * 7) % FLAMES) / FLAMES) * (1 - life * 0.6)
      dummy.position.set(Math.cos(angle) * radius + life * life * 0.7 + Math.sin(time.current * 5 + i) * 0.09, y + life * (1.5 + (i % 11) * 0.16), Math.sin(angle) * radius)
      const size = Math.sin(Math.min(1, life * 1.15) * Math.PI) * (0.1 + (i % 7) * 0.028) + 0.01
      dummy.scale.set(size, size * 2.3, size)
      dummy.updateMatrix()
      flames.setMatrixAt(i, dummy.matrix)
      flames.setColorAt(i, color.setRGB(1.5 * (1 - life * 0.6), 0.52 * (1 - life) ** 1.4 + 0.03, 0.09 * (1 - life) ** 2))
    }
    for (let i = 0; i < SMOKE; i += 1) {
      const life = (time.current * 0.16 + i / SMOKE) % 1
      dummy.position.set(life * life * 6 + Math.sin(i * 3.1) * 0.4, y + 1.2 + life * 8.5, Math.cos(i * 1.7) * 0.5 + life * 1.6)
      dummy.scale.setScalar(0.35 + life * 1.75)
      if (life > 0.8) dummy.scale.multiplyScalar((1 - life) / 0.2)
      dummy.updateMatrix()
      smoke.setMatrixAt(i, dummy.matrix)
    }
    flames.instanceMatrix.needsUpdate = true
    if (flames.instanceColor) flames.instanceColor.needsUpdate = true
    smoke.instanceMatrix.needsUpdate = true
    if (lightRef.current) lightRef.current.intensity = 20 + Math.sin(time.current * 17) * 6
  })

  return (
    <group>
      <instancedMesh ref={flameRef} args={[undefined, undefined, FLAMES]} frustumCulled={false} renderOrder={2}>
        <icosahedronGeometry args={[1, 1]} /><meshBasicMaterial transparent opacity={glowing ? 0.55 : 0.7} blending={glowing ? THREE.AdditiveBlending : THREE.NormalBlending} depthWrite={false} />
      </instancedMesh>
      <instancedMesh ref={smokeRef} args={[undefined, undefined, SMOKE]} frustumCulled={false} renderOrder={1}>
        <icosahedronGeometry args={[1, 2]} /><meshStandardMaterial color="#3c3c40" transparent opacity={0.13} depthWrite={false} roughness={1} />
      </instancedMesh>
      <pointLight ref={lightRef} position={[0, y + 1.2, 0]} color="#ff6a24" distance={16} decay={1.6} />
    </group>
  )
}
