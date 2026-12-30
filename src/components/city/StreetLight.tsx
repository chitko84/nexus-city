import { useCityStore } from '../../store/useCityStore'

interface StreetLightProps {
  position: [number, number, number]
  rotationY?: number
  castsLight?: boolean
}

export function StreetLight({ position, rotationY = 0, castsLight = false }: StreetLightProps) {
  const height = 2.0
  const poleRadius = 0.03

  const timeOfDay = useCityStore((state) => state.timeOfDay)
  const activeEvent = useCityStore((state) => state.activeEvent)

  const isNight = timeOfDay === 'night'
  const isPowerOutage = activeEvent === 'powerOutage'

  // Shut off lights in the West half (X < 0) during a power outage
  const isBlackoutSegment = isPowerOutage && position[0] < 0
  const shouldBeOn = isNight && !isBlackoutSegment

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh position={[0, 0.035, 0]} receiveShadow>
        <cylinderGeometry args={[0.11, 0.13, 0.07, 8]} />
        <meshStandardMaterial color="#263540" roughness={0.5} metalness={0.72} />
      </mesh>

      {/* Vertical Pole */}
      <mesh position={[0, height / 2, 0]}>
        <cylinderGeometry args={[poleRadius, poleRadius, height, 5]} />
        <meshStandardMaterial color="#536371" roughness={0.4} metalness={0.82} />
      </mesh>

      {/* Horizontal arm extending toward road */}
      <mesh position={[0.2, height - 0.05, 0]}>
        <boxGeometry args={[0.4, 0.06, 0.06]} />
        <meshStandardMaterial color="#445361" roughness={0.4} metalness={0.82} />
      </mesh>

      {/* Emissive bulb fixture */}
      <mesh position={[0.35, height - 0.1, 0]}>
        <boxGeometry args={[0.14, 0.065, 0.1]} />
        <meshStandardMaterial
          color={shouldBeOn ? '#fff5c2' : '#6d6b59'}
          emissive="#f5c451"
          emissiveIntensity={shouldBeOn ? 4.5 : 0.0}
          roughness={0.18}
          toneMapped={false}
        />
      </mesh>

      {/* Subtle downward glow (dimmed off during day or blackout) */}
      {castsLight && (
        <pointLight
          position={[0.35, height - 0.15, 0]}
          color="#fef08a"
          intensity={shouldBeOn ? 1.8 : 0.0}
          distance={4.5}
          decay={2}
        />
      )}

      <mesh position={[0.35, 0.008, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.72, 24]} />
        <meshBasicMaterial
          color="#ffe59a"
          transparent
          opacity={shouldBeOn ? 0.075 : 0}
          depthWrite={false}
        />
      </mesh>
    </group>
  )
}
