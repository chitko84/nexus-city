import { useCityStore } from '../../store/useCityStore'

interface MetroEntranceProps {
  position: [number, number, number]
  rotationY?: number
  accessible?: boolean
}

export function MetroEntrance({ position, rotationY = 0, accessible = false }: MetroEntranceProps) {
  const timeOfDay = useCityStore((state) => state.timeOfDay)
  const activeEvent = useCityStore((state) => state.activeEvent)
  const lightsOn = timeOfDay === 'night' && activeEvent !== 'powerOutage'

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh position={[0, 0.025, 0.72]}>
        <boxGeometry args={[2.15, 0.05, 2.9]} />
        <meshStandardMaterial color="#071015" roughness={0.92} />
      </mesh>
      {Array.from({ length: 6 }, (_, index) => (
        <mesh key={index} position={[0, -index * 0.11, 0.15 + index * 0.38]}>
          <boxGeometry args={[1.55, 0.16, 0.34]} />
          <meshStandardMaterial color="#46545a" roughness={0.78} metalness={0.2} />
        </mesh>
      ))}
      {[-0.92, 0.92].map((x) => (
        <group key={x} position={[x, 0, 0.7]}>
          <mesh position={[0, 0.48, 0]}>
            <boxGeometry args={[0.06, 0.96, 2.8]} />
            <meshStandardMaterial color="#586973" roughness={0.38} metalness={0.74} />
          </mesh>
          <mesh position={[0, 1.18, 0]}>
            <boxGeometry args={[0.08, 0.12, 3]} />
            <meshStandardMaterial color="#6e7d84" roughness={0.34} metalness={0.78} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 1.72, 1.25]}>
        <boxGeometry args={[2.35, 0.12, 2.25]} />
        <meshStandardMaterial color="#274450" transparent opacity={0.7} roughness={0.16} metalness={0.52} />
      </mesh>
      <group position={[0, 1.72, -0.02]}>
        <mesh>
          <boxGeometry args={[1.8, 0.52, 0.12]} />
          <meshStandardMaterial color="#102833" emissive="#0c5263" emissiveIntensity={lightsOn ? 1.2 : 0.2} />
        </mesh>
        <mesh position={[-0.52, 0, -0.07]} rotation={[0, 0, -0.18]}>
          <boxGeometry args={[0.1, 0.3, 0.04]} />
          <meshStandardMaterial color="#88e8f5" emissive="#35c4db" emissiveIntensity={lightsOn ? 2.4 : 0.65} toneMapped={!lightsOn} />
        </mesh>
        <mesh position={[-0.32, 0, -0.07]} rotation={[0, 0, 0.18]}>
          <boxGeometry args={[0.1, 0.3, 0.04]} />
          <meshStandardMaterial color="#88e8f5" emissive="#35c4db" emissiveIntensity={lightsOn ? 2.4 : 0.65} toneMapped={!lightsOn} />
        </mesh>
        <mesh position={[0.36, 0, -0.07]}>
          <boxGeometry args={[0.62, 0.06, 0.04]} />
          <meshStandardMaterial color="#bcebf1" emissive="#5acddd" emissiveIntensity={lightsOn ? 1.8 : 0.4} toneMapped={!lightsOn} />
        </mesh>
      </group>
      {accessible && (
        <mesh position={[0, 0.12, -0.82]}>
          <boxGeometry args={[1.2, 0.05, 0.12]} />
          <meshStandardMaterial color="#5fe1ef" emissive="#31c0d6" emissiveIntensity={lightsOn ? 1.8 : 0.4} toneMapped={!lightsOn} />
        </mesh>
      )}
    </group>
  )
}
