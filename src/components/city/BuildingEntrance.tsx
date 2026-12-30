import type { BuildingData } from '../../data/buildings'
import { useCityStore } from '../../store/useCityStore'

interface BuildingEntranceProps {
  building: BuildingData
  blackedOut: boolean
}

export function BuildingEntrance({ building, blackedOut }: BuildingEntranceProps) {
  const timeOfDay = useCityStore((state) => state.timeOfDay)
  const isNight = timeOfDay === 'night'
  const facadeDepth = building.type === 'tower' ? building.depth * 0.8 : building.depth
  const entranceWidth = building.use === 'retail' || building.use === 'commercial' ? 0.82 : 0.62
  const isWarmEntrance = building.use === 'residential' || building.use === 'hotel'
  const isHospital = building.use === 'hospital'
  const lightColor = isHospital ? '#ff6b6b' : isWarmEntrance ? '#f3c77d' : '#78d7ea'
  const lightEmissive = isHospital ? '#dc2626' : isWarmEntrance ? '#c78636' : '#1d9ebb'

  return (
    <group position={[0, -building.height / 2, facadeDepth / 2 + 0.045]}>
      <mesh position={[0, 0.44, 0]}>
        <boxGeometry args={[entranceWidth, 0.84, 0.065]} />
        <meshStandardMaterial
          color={blackedOut ? '#071018' : '#132d3c'}
          emissive={blackedOut ? '#000000' : lightEmissive}
          emissiveIntensity={blackedOut ? 0 : isNight ? 0.8 : 0.16}
          roughness={0.18}
          metalness={0.58}
        />
      </mesh>

      <mesh position={[0, 0.9, 0.1]}>
        <boxGeometry args={[entranceWidth + 0.34, 0.07, 0.28]} />
        <meshStandardMaterial color="#3a4a54" roughness={0.48} metalness={0.62} />
      </mesh>

      <mesh position={[0, 0.94, 0.13]}>
        <boxGeometry args={[entranceWidth * 0.64, 0.025, 0.08]} />
        <meshStandardMaterial
          color={lightColor}
          emissive={lightEmissive}
          emissiveIntensity={blackedOut ? 0 : isNight ? 1.8 : 0.3}
          toneMapped={false}
        />
      </mesh>

      <mesh position={[0, 0.025, 0.13]} receiveShadow>
        <boxGeometry args={[entranceWidth + 0.44, 0.05, 0.3]} />
        <meshStandardMaterial color="#48545a" roughness={0.86} />
      </mesh>

      {isHospital && !blackedOut && (
        <mesh position={[0, 0.72, 0.04]}>
          <boxGeometry args={[entranceWidth + 0.18, 0.055, 0.03]} />
          <meshStandardMaterial color="#ff7b7b" emissive="#ef4444" emissiveIntensity={1.5} toneMapped={false} />
        </mesh>
      )}
    </group>
  )
}
