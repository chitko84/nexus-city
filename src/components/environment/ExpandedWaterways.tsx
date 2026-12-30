import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useCityStore } from '../../store/useCityStore'

function SmallBoat({ color, lightsOn }: { color: string; lightsOn: boolean }) {
  return (
    <group>
      <mesh position={[0, 0.2, -0.25]}>
        <boxGeometry args={[1.2, 0.45, 1.65]} />
        <meshStandardMaterial color={color} roughness={0.52} metalness={0.28} />
      </mesh>
      <mesh position={[0, 0.2, 0.92]} rotation={[Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.6, 1.35, 4]} />
        <meshStandardMaterial color={color} roughness={0.52} metalness={0.28} />
      </mesh>
      <mesh position={[0, 0.55, -0.25]}>
        <boxGeometry args={[0.72, 0.5, 0.95]} />
        <meshStandardMaterial color="#eef1e7" roughness={0.4} metalness={0.18} />
      </mesh>
      <mesh position={[0, 0.76, 0.35]}>
        <sphereGeometry args={[0.075, 7, 5]} />
        <meshStandardMaterial color="#fff0b0" emissive="#ffe28a" emissiveIntensity={lightsOn ? 2.5 : 0.1} toneMapped={!lightsOn} />
      </mesh>
    </group>
  )
}

export function ExpandedWaterways() {
  const timeOfDay = useCityStore((state) => state.timeOfDay)
  const weatherMode = useCityStore((state) => state.weatherMode)
  const isSimulationRunning = useCityStore((state) => state.isSimulationRunning)
  const simulationSpeed = useCityStore((state) => state.simulationSpeed)
  const patrolRef = useRef<THREE.Group>(null)
  const canalBoatRef = useRef<THREE.Group>(null)
  const patrolProgress = useRef(0.2)
  const canalProgress = useRef(0.7)
  const isNight = timeOfDay === 'night'
  const lightsOn = isNight || weatherMode === 'rain'

  useFrame((_, delta) => {
    if (!isSimulationRunning) return
    const speed = Math.min(simulationSpeed, 3.5)
    patrolProgress.current = (patrolProgress.current + delta * 0.014 * speed) % 1
    canalProgress.current = (canalProgress.current + delta * 0.02 * speed) % 1
    if (patrolRef.current) patrolRef.current.position.set(74, 0.18, -58 + patrolProgress.current * 118)
    if (canalBoatRef.current) canalBoatRef.current.position.set(12 + canalProgress.current * 55, 0.16, -43.2)
  })

  const bridge = weatherMode === 'rain' ? '#707976' : '#b8af9e'

  return (
    <group>
      {/* Stone-edged canal, three crossings, and a marina boardwalk. */}
      {[-47.05, -38.95].map((z) => (
        <mesh key={z} position={[38, 0.12, z]}>
          <boxGeometry args={[63, 0.3, 0.35]} />
          <meshStandardMaterial color={'#a49e91'} roughness={0.72} metalness={0.18} />
        </mesh>
      ))}
      {[17, 33, 51].map((x, index) => (
        <group key={x} position={[x, 0.48 + index * 0.12, -43]}>
          <mesh receiveShadow>
            <boxGeometry args={[4.2, 0.32, 10]} />
            <meshStandardMaterial color={bridge} roughness={0.7} metalness={0.23} />
          </mesh>
          {[-1.92, 1.92].map((offset) => (
            <mesh key={offset} position={[offset, 0.48, 0]}>
              <boxGeometry args={[0.12, 0.78, 10]} />
              <meshStandardMaterial color="#617178" roughness={0.45} metalness={0.64} />
            </mesh>
          ))}
          <mesh position={[0, 0.19, 0]}>
            <boxGeometry args={[0.055, 0.02, 8.8]} />
            <meshBasicMaterial color="#eee0bb" />
          </mesh>
        </group>
      ))}

      <mesh position={[46, 0.16, -37.5]} receiveShadow>
        <boxGeometry args={[25, 0.24, 2.3]} />
        <meshStandardMaterial color={'#b39c7b'} roughness={0.72} metalness={0.25} />
      </mesh>
      {[36, 41, 46, 51, 56].map((x) => (
        <group key={x} position={[x, 0.24, -36]}>
          <mesh><boxGeometry args={[0.16, 0.9, 0.16]} /><meshStandardMaterial color="#4e6067" metalness={0.66} roughness={0.42} /></mesh>
          <mesh position={[0, 0.5, 0]}><sphereGeometry args={[0.09, 7, 5]} /><meshStandardMaterial color="#bdebf0" emissive="#52cad6" emissiveIntensity={lightsOn ? 1.8 : 0.18} toneMapped={!lightsOn} /></mesh>
        </group>
      ))}

      <group ref={patrolRef} position={[74, 0.18, -34]}><SmallBoat color="#e2a64f" lightsOn={lightsOn} /></group>
      <group ref={canalBoatRef} position={[52, 0.16, -43.2]} rotation={[0, Math.PI / 2, 0]}><SmallBoat color="#4c88aa" lightsOn={lightsOn} /></group>

      {/* Moored leisure craft make the marina read as active without additional frame loops. */}
      {[[48, -34.6], [53, -34.3], [58, -34.7]].map(([x, z], index) => (
        <group key={x} position={[x, 0.15, z]} rotation={[0, index % 2 ? -0.12 : 0.08, 0]} scale={0.72}>
          <SmallBoat color={['#e8e2d2', '#cf795f', '#78a99f'][index]} lightsOn={lightsOn} />
        </group>
      ))}
    </group>
  )
}
