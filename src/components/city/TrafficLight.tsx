import { useCityStore } from '../../store/useCityStore'

interface TrafficLightProps {
  position: [number, number, number]
  direction: 'NS' | 'EW'
  rotationY?: number
}

export function TrafficLight({ position, direction, rotationY = 0 }: TrafficLightProps) {
  const phase = useCityStore((state) => state.trafficLightPhase)

  // Determine light colors based on current phase and direction
  // phase values:
  // 0: NS Green, EW Red
  // 1: NS Yellow, EW Red
  // 2: NS Red, EW Green
  // 3: NS Red, EW Yellow
  let isRed = false
  let isYellow = false
  let isGreen = false

  if (direction === 'NS') {
    if (phase === 0) isGreen = true
    else if (phase === 1) isYellow = true
    else isRed = true
  } else {
    if (phase === 2) isGreen = true
    else if (phase === 3) isYellow = true
    else isRed = true
  }

  const poleHeight = 2.2
  const poleRadius = 0.03

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Vertical Metal Pole */}
      <mesh position={[0, poleHeight / 2, 0]}>
        <cylinderGeometry args={[poleRadius, poleRadius, poleHeight, 5]} />
        <meshStandardMaterial color="#465665" roughness={0.42} metalness={0.78} />
      </mesh>

      {/* Horizontal cantilever arm over road */}
      <mesh position={[0.25, poleHeight - 0.05, 0]}>
        <boxGeometry args={[0.5, 0.05, 0.05]} />
        <meshStandardMaterial color="#3a4753" roughness={0.42} metalness={0.78} />
      </mesh>

      {/* Light Head Housing */}
      <mesh position={[0.5, poleHeight - 0.25, 0]}>
        <boxGeometry args={[0.16, 0.5, 0.15]} />
        <meshStandardMaterial color="#111820" roughness={0.5} metalness={0.58} />
      </mesh>

      {/* Light Bulbs */}
      {/* RED Light (Top) */}
      <mesh position={[0.5, poleHeight - 0.13, 0.07]}>
        <sphereGeometry args={[0.052, 10, 8]} />
        <meshStandardMaterial
          color={isRed ? '#ef4444' : '#1e1b4b'}
          emissive={isRed ? '#ef4444' : '#000000'}
          emissiveIntensity={isRed ? 5.0 : 0.0}
          roughness={0.16}
          toneMapped={false}
        />
      </mesh>

      {/* YELLOW Light (Middle) */}
      <mesh position={[0.5, poleHeight - 0.25, 0.07]}>
        <sphereGeometry args={[0.052, 10, 8]} />
        <meshStandardMaterial
          color={isYellow ? '#fbbf24' : '#451a03'}
          emissive={isYellow ? '#d97706' : '#000000'}
          emissiveIntensity={isYellow ? 5.0 : 0.0}
          roughness={0.16}
          toneMapped={false}
        />
      </mesh>

      {/* GREEN Light (Bottom) */}
      <mesh position={[0.5, poleHeight - 0.37, 0.07]}>
        <sphereGeometry args={[0.052, 10, 8]} />
        <meshStandardMaterial
          color={isGreen ? '#10b981' : '#022c22'}
          emissive={isGreen ? '#10b981' : '#000000'}
          emissiveIntensity={isGreen ? 5.0 : 0.0}
          roughness={0.16}
          toneMapped={false}
        />
      </mesh>
    </group>
  )
}
