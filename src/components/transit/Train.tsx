import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useCityStore } from '../../store/useCityStore'

export function Train() {
  const isSimulationRunning = useCityStore((state) => state.isSimulationRunning)
  const simulationSpeed = useCityStore((state) => state.simulationSpeed)
  const timeOfDay = useCityStore((state) => state.timeOfDay)
  const weatherMode = useCityStore((state) => state.weatherMode)
  const trainRef = useRef<THREE.Group>(null)
  const position = useRef(-38)
  const lightsOn = timeOfDay === 'night' || weatherMode === 'rain'

  useFrame((_, delta) => {
    if (!isSimulationRunning || !trainRef.current) return
    position.current += delta * 3.4 * Math.min(simulationSpeed, 4)
    if (position.current > 42) position.current = -42
    trainRef.current.position.x = position.current
  })

  return (
    <group ref={trainRef} position={[-38, 0.43, 19]} rotation={[0, Math.PI / 2, 0]}>
      {[-4.5, -1.5, 1.5, 4.5].map((z, index) => (
        <group key={z} position={[0, 0, z]}>
          <mesh position={[0, 0.58, 0]} castShadow={index === 0}>
            <boxGeometry args={[1.3, 1.16, 2.72]} />
            <meshStandardMaterial color={index === 0 ? '#2f8294' : '#385563'} roughness={0.38} metalness={0.56} />
          </mesh>
          <mesh position={[0, 0.72, 0]}>
            <boxGeometry args={[1.32, 0.38, 2.1]} />
            <meshStandardMaterial color="#07151f" emissive="#164657" emissiveIntensity={lightsOn ? 0.9 : 0.16} roughness={0.18} metalness={0.48} />
          </mesh>
          <mesh position={[0, -0.02, -0.72]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.14, 0.14, 1.42, 8]} />
            <meshStandardMaterial color="#171d22" roughness={0.7} metalness={0.46} />
          </mesh>
          <mesh position={[0, -0.02, 0.72]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.14, 0.14, 1.42, 8]} />
            <meshStandardMaterial color="#171d22" roughness={0.7} metalness={0.46} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 0.65, 6]}>
        <boxGeometry args={[0.7, 0.12, 0.08]} />
        <meshStandardMaterial color="#fff1bd" emissive="#ffe18a" emissiveIntensity={lightsOn ? 3 : 0.4} toneMapped={!lightsOn} />
      </mesh>
    </group>
  )
}
