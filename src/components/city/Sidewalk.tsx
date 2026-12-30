import { useCityStore } from '../../store/useCityStore'

interface SidewalkProps {
  position: [number, number, number]
  width: number
  length: number
  direction: 'horizontal' | 'vertical'
}

export function Sidewalk({ position, width, length, direction }: SidewalkProps) {
  const timeOfDay = useCityStore((state) => state.timeOfDay)
  const weatherMode = useCityStore((state) => state.weatherMode)
  const planeWidth = direction === 'horizontal' ? length : width
  const planeHeight = direction === 'horizontal' ? width : length
  const isNight = timeOfDay === 'night'

  return (
    <group position={position}>
      <mesh position={[0, 0.035, 0]} receiveShadow>
        <boxGeometry args={[planeWidth, 0.07, planeHeight]} />
        <meshStandardMaterial
          color={isNight ? '#435262' : weatherMode === 'rain' ? '#747c7a' : '#b5b2a4'}
          roughness={0.82}
          metalness={0.05}
        />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.071, 0]}>
        <planeGeometry args={[planeWidth * 0.72, planeHeight * 0.72]} />
        <meshBasicMaterial color={isNight ? '#657485' : '#e0dac8'} transparent opacity={isNight ? 0.16 : 0.34} />
      </mesh>
    </group>
  )
}
