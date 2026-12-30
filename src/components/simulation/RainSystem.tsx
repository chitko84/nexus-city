import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { useCityStore } from '../../store/useCityStore'
import * as THREE from 'three'

export function RainSystem() {
  const weatherMode = useCityStore((state) => state.weatherMode)
  const isSimulationRunning = useCityStore((state) => state.isSimulationRunning)
  const simulationSpeed = useCityStore((state) => state.simulationSpeed)

  const groupRef1 = useRef<THREE.Points>(null)
  const groupRef2 = useRef<THREE.Points>(null)
  const groupRef3 = useRef<THREE.Points>(null)

  const particleCount = 450

  // Generate random vertex coordinates once per group to avoid recalculating on render
  const [positions1, positions2, positions3] = useMemo(() => {
    const gen = (initialSeed: number) => {
      let seed = initialSeed
      const random = () => {
        seed = (seed * 16807) % 2147483647
        return (seed - 1) / 2147483646
      }
      const arr = new Float32Array(particleCount * 3)
      for (let i = 0; i < particleCount * 3; i += 3) {
        arr[i] = (random() - 0.5) * 40 // X dispersion
        arr[i + 1] = random() * 15 // Y dispersion
        arr[i + 2] = (random() - 0.5) * 40 // Z dispersion
      }
      return arr
    }
    return [gen(17), gen(43), gen(89)]
  }, [])

  useFrame((_, delta) => {
    if (weatherMode !== 'rain' || !isSimulationRunning) return

    // Cap rain speed multiplier visually so it looks nice at 20x
    const speedScale = Math.min(simulationSpeed, 4.0)

    const fallSpeed1 = 8.0 * speedScale
    const fallSpeed2 = 11.0 * speedScale
    const fallSpeed3 = 6.0 * speedScale

    // Translate group coordinates down
    if (groupRef1.current) {
      groupRef1.current.position.y -= fallSpeed1 * delta
      if (groupRef1.current.position.y < -15) groupRef1.current.position.y = 15
    }
    if (groupRef2.current) {
      groupRef2.current.position.y -= fallSpeed2 * delta
      if (groupRef2.current.position.y < -15) groupRef2.current.position.y = 15
    }
    if (groupRef3.current) {
      groupRef3.current.position.y -= fallSpeed3 * delta
      if (groupRef3.current.position.y < -15) groupRef3.current.position.y = 15
    }
  })

  if (weatherMode !== 'rain') return null

  return (
    <group>
      <points ref={groupRef1} position={[0, 0, 0]}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[positions1, 3]}
          />
        </bufferGeometry>
        <pointsMaterial
          color="#93c5fd"
          size={0.095}
          transparent
          opacity={0.72}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          sizeAttenuation
        />
      </points>

      <points ref={groupRef2} position={[0, 5, 0]}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[positions2, 3]}
          />
        </bufferGeometry>
        <pointsMaterial
          color="#60a5fa"
          size={0.06}
          transparent
          opacity={0.62}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          sizeAttenuation
        />
      </points>

      <points ref={groupRef3} position={[0, 10, 0]}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[positions3, 3]}
          />
        </bufferGeometry>
        <pointsMaterial
          color="#bfdbfe"
          size={0.1}
          transparent
          opacity={0.5}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          sizeAttenuation
        />
      </points>
    </group>
  )
}
