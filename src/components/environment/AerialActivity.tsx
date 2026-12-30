import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useCityStore } from '../../store/useCityStore'

function Helicopter({ color, lightsOn }: { color: string; lightsOn: boolean }) {
  return (
    <group>
      <mesh scale={[1.45, 0.62, 0.72]}>
        <sphereGeometry args={[0.72, 10, 7]} />
        <meshStandardMaterial color={color} roughness={0.38} metalness={0.42} />
      </mesh>
      <mesh position={[0, 0.05, 1.25]}>
        <boxGeometry args={[0.14, 0.16, 2.1]} />
        <meshStandardMaterial color={color} roughness={0.42} metalness={0.42} />
      </mesh>
      <mesh position={[0, 0.12, 2.25]} rotation={[0, 0, Math.PI / 2]}>
        <boxGeometry args={[0.08, 0.9, 0.45]} />
        <meshStandardMaterial color="#d9e2dc" roughness={0.42} metalness={0.36} />
      </mesh>
      <mesh position={[0, 0.2, -0.55]} scale={[1.01, 0.46, 0.16]}>
        <sphereGeometry args={[0.58, 9, 6]} />
        <meshStandardMaterial color="#193442" roughness={0.2} metalness={0.52} />
      </mesh>
      <mesh name="main-rotor" position={[0, 0.72, 0]}>
        <boxGeometry args={[4.3, 0.035, 0.1]} />
        <meshStandardMaterial color="#3c494d" metalness={0.7} roughness={0.35} />
      </mesh>
      {[-0.5, 0.5].map((x) => (
        <group key={x} position={[x, -0.58, 0.12]}>
          <mesh><boxGeometry args={[0.06, 0.65, 0.06]} /><meshStandardMaterial color="#44545a" metalness={0.66} /></mesh>
          <mesh position={[0, -0.32, 0]}><boxGeometry args={[0.75, 0.05, 0.08]} /><meshStandardMaterial color="#44545a" metalness={0.66} /></mesh>
        </group>
      ))}
      <mesh position={[0, 0, -0.75]}>
        <sphereGeometry args={[0.08, 7, 5]} />
        <meshStandardMaterial color="#ff7066" emissive="#f04c43" emissiveIntensity={lightsOn ? 2.4 : 0.1} toneMapped={!lightsOn} />
      </mesh>
    </group>
  )
}

function Balloon({ color, opacity }: { color: string; opacity: number }) {
  return (
    <group>
      <mesh position={[0, 1.25, 0]} scale={[1, 1.28, 1]}>
        <sphereGeometry args={[1.35, 12, 9]} />
        <meshStandardMaterial color={color} roughness={0.86} transparent opacity={opacity} />
      </mesh>
      {[-0.42, 0.42].map((x) => (
        <mesh key={x} position={[x, -0.2, 0]} rotation={[0, 0, x > 0 ? -0.12 : 0.12]}>
          <cylinderGeometry args={[0.015, 0.015, 1.6, 4]} />
          <meshStandardMaterial color="#786b58" />
        </mesh>
      ))}
      <mesh position={[0, -1.02, 0]}>
        <boxGeometry args={[0.65, 0.52, 0.65]} />
        <meshStandardMaterial color="#9a7651" roughness={0.92} />
      </mesh>
    </group>
  )
}

export function AerialActivity() {
  const timeOfDay = useCityStore((state) => state.timeOfDay)
  const weatherMode = useCityStore((state) => state.weatherMode)
  const isSimulationRunning = useCityStore((state) => state.isSimulationRunning)
  const simulationSpeed = useCityStore((state) => state.simulationSpeed)
  const helicopterA = useRef<THREE.Group>(null)
  const helicopterB = useRef<THREE.Group>(null)
  const balloonGroup = useRef<THREE.Group>(null)
  const phase = useRef(0)
  const isNight = timeOfDay === 'night'
  const lightsOn = isNight || weatherMode === 'rain'
  const atmosphericOpacity = weatherMode === 'fog' ? 0.18 : weatherMode === 'rain' ? 0.58 : isNight ? 0.38 : 0.84

  useFrame((_, delta) => {
    if (!isSimulationRunning) return
    phase.current += delta * 0.075 * Math.min(simulationSpeed, 2.5)
    const t = phase.current
    if (helicopterA.current) {
      helicopterA.current.position.set(Math.cos(t) * 35, 20 + Math.sin(t * 1.7) * 1.3, Math.sin(t) * 30)
      helicopterA.current.rotation.y = -t + Math.PI / 2
      const rotor = helicopterA.current.getObjectByName('main-rotor')
      if (rotor) rotor.rotation.y += delta * 18
    }
    if (helicopterB.current) {
      helicopterB.current.position.set(18 + Math.cos(-t * 0.72) * 44, 25 + Math.sin(t) * 1.6, 6 + Math.sin(-t * 0.72) * 39)
      helicopterB.current.rotation.y = t * 0.72 - Math.PI / 2
      const rotor = helicopterB.current.getObjectByName('main-rotor')
      if (rotor) rotor.rotation.y += delta * 16
    }
    if (balloonGroup.current) {
      balloonGroup.current.position.x = Math.sin(t * 0.18) * 3
      balloonGroup.current.position.y = Math.sin(t * 0.24) * 0.8
    }
  })

  return (
    <group>
      <group ref={helicopterA} position={[35, 20, 0]} scale={0.78}><Helicopter color="#e0a84d" lightsOn={lightsOn} /></group>
      <group ref={helicopterB} position={[-26, 25, 22]} scale={0.66}><Helicopter color="#5b94aa" lightsOn={lightsOn} /></group>
      <group ref={balloonGroup}>
        <group position={[-53, 29, -40]} scale={1.2}><Balloon color="#d98768" opacity={atmosphericOpacity} /></group>
        <group position={[4, 35, -66]} scale={0.9}><Balloon color="#e5bd61" opacity={atmosphericOpacity * 0.82} /></group>
        <group position={[51, 31, 52]} scale={1.05}><Balloon color="#73a99d" opacity={atmosphericOpacity * 0.72} /></group>
      </group>
    </group>
  )
}

