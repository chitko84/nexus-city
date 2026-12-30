import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useCityStore } from '../../store/useCityStore'

type VesselKind = 'cargo' | 'ferry' | 'service'

function VesselModel({ kind, lightsOn }: { kind: VesselKind; lightsOn: boolean }) {
  const length = kind === 'cargo' ? 7.5 : kind === 'ferry' ? 4.4 : 2.8
  const width = kind === 'cargo' ? 2.1 : kind === 'ferry' ? 1.6 : 1.1
  const hullColor = kind === 'cargo' ? '#394852' : kind === 'ferry' ? '#e2e8e8' : '#d19a45'

  return (
    <group>
      <mesh position={[0, 0.18, 0]}>
        <boxGeometry args={[width, 0.55, length]} />
        <meshStandardMaterial color={hullColor} roughness={0.54} metalness={0.38} />
      </mesh>
      <mesh position={[0, 0.58, kind === 'cargo' ? -2.1 : 0]}>
        <boxGeometry args={[width * 0.72, kind === 'service' ? 0.5 : 0.85, length * 0.24]} />
        <meshStandardMaterial color="#d7e2e5" roughness={0.42} metalness={0.28} />
      </mesh>
      {kind === 'cargo' && [-1.15, 0.05, 1.25].map((z, index) => (
        <mesh key={z} position={[0, 0.78, z]}>
          <boxGeometry args={[1.55, 0.58, 1.02]} />
          <meshStandardMaterial color={['#41677a', '#8b5347', '#5d704f'][index]} roughness={0.62} metalness={0.28} />
        </mesh>
      ))}
      <mesh position={[-width * 0.34, 0.55, length * 0.35]}>
        <sphereGeometry args={[0.075, 7, 5]} />
        <meshStandardMaterial color="#5df0a7" emissive="#2dd47f" emissiveIntensity={lightsOn ? 2.7 : 0.1} toneMapped={!lightsOn} />
      </mesh>
      <mesh position={[width * 0.34, 0.55, length * 0.35]}>
        <sphereGeometry args={[0.075, 7, 5]} />
        <meshStandardMaterial color="#ff6767" emissive="#ef3434" emissiveIntensity={lightsOn ? 2.7 : 0.1} toneMapped={!lightsOn} />
      </mesh>
    </group>
  )
}

export function Vessels() {
  const timeOfDay = useCityStore((state) => state.timeOfDay)
  const weatherMode = useCityStore((state) => state.weatherMode)
  const isSimulationRunning = useCityStore((state) => state.isSimulationRunning)
  const simulationSpeed = useCityStore((state) => state.simulationSpeed)
  const cargoRef = useRef<THREE.Group>(null)
  const ferryRef = useRef<THREE.Group>(null)
  const cargoProgress = useRef(0.18)
  const ferryProgress = useRef(0.62)
  const lightsOn = timeOfDay === 'night' || weatherMode === 'rain'

  useFrame((_, delta) => {
    if (!isSimulationRunning) return
    const visualSpeed = Math.min(simulationSpeed, 4)

    cargoProgress.current = (cargoProgress.current + delta * 0.012 * visualSpeed) % 1
    ferryProgress.current = (ferryProgress.current + delta * 0.018 * visualSpeed) % 1

    if (cargoRef.current) {
      cargoRef.current.position.set(63, 0.2, -42 + cargoProgress.current * 84)
    }
    if (ferryRef.current) {
      ferryRef.current.position.set(44 + ferryProgress.current * 32, 0.18, -10)
    }
  })

  return (
    <group>
      <group ref={cargoRef} position={[63, 0.2, -27]}>
        <VesselModel kind="cargo" lightsOn={lightsOn} />
      </group>
      <group ref={ferryRef} position={[64, 0.18, -10]} rotation={[0, Math.PI / 2, 0]}>
        <VesselModel kind="ferry" lightsOn={lightsOn} />
      </group>
      <group position={[50, 0.16, 31]} rotation={[0, -0.3, 0]}>
        <VesselModel kind="service" lightsOn={lightsOn} />
      </group>
    </group>
  )
}
