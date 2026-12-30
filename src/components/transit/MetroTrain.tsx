import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useCityStore } from '../../store/useCityStore'

export function MetroTrain() {
  const isSimulationRunning = useCityStore((state) => state.isSimulationRunning)
  const simulationSpeed = useCityStore((state) => state.simulationSpeed)
  const activeEvent = useCityStore((state) => state.activeEvent)
  const trainRef = useRef<THREE.Group>(null)
  const position = useRef(-46)

  useFrame(({ camera }, delta) => {
    const train = trainRef.current
    if (!train) return

    const dx = camera.position.x + 20
    const dz = camera.position.z - 19
    train.visible = camera.position.y < 0.8 && dx * dx + dz * dz < 1100

    if (!isSimulationRunning) return
    const nearPlatform = position.current > -33 && position.current < -7
    const speed = (nearPlatform ? 1.15 : 3.1) * Math.min(simulationSpeed, 4)
    position.current += delta * speed
    if (position.current > 10) position.current = -48
    train.position.x = position.current
  })

  const blackout = activeEvent === 'powerOutage'

  return (
    <group ref={trainRef} position={[-46, -3.72, 19]} visible={false}>
      {[-4.3, 0, 4.3].map((x, index) => (
        <group key={x} position={[x, 0, 0]}>
          <mesh position={[0, 0.72, 0]}>
            <boxGeometry args={[4.05, 1.38, 1.48]} />
            <meshStandardMaterial color={index === 2 ? '#247b8d' : '#344d59'} roughness={0.38} metalness={0.55} fog={false} />
          </mesh>
          {[-0.76, 0, 0.76].map((windowX) => (
            <mesh key={windowX} position={[windowX, 0.86, -0.755]}>
              <boxGeometry args={[0.56, 0.5, 0.04]} />
              <meshStandardMaterial
                color={blackout ? '#10171b' : '#b7edf2'}
                emissive="#58cadb"
                emissiveIntensity={blackout ? 0.05 : 1.15}
                toneMapped={blackout}
                fog={false}
              />
            </mesh>
          ))}
          <mesh position={[-1.18, 0.05, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.16, 0.16, 1.58, 8]} />
            <meshStandardMaterial color="#151b1f" roughness={0.72} metalness={0.48} fog={false} />
          </mesh>
          <mesh position={[1.18, 0.05, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.16, 0.16, 1.58, 8]} />
            <meshStandardMaterial color="#151b1f" roughness={0.72} metalness={0.48} fog={false} />
          </mesh>
        </group>
      ))}
      <mesh position={[6.38, 0.78, 0]} rotation={[0, Math.PI / 2, 0]}>
        <boxGeometry args={[0.72, 0.12, 0.08]} />
        <meshStandardMaterial color="#fff3bd" emissive="#ffe18b" emissiveIntensity={blackout ? 0.3 : 3} toneMapped={blackout} fog={false} />
      </mesh>
      <mesh position={[-6.38, 0.78, 0]} rotation={[0, Math.PI / 2, 0]}>
        <boxGeometry args={[0.72, 0.12, 0.08]} />
        <meshStandardMaterial color="#ff5c5c" emissive="#ef3838" emissiveIntensity={blackout ? 0.25 : 2.4} toneMapped={blackout} fog={false} />
      </mesh>
    </group>
  )
}
