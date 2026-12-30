import { useMemo } from 'react'
import { useCityStore } from '../../store/useCityStore'

interface RoadProps {
  position: [number, number, number]
  width: number
  length: number
  direction: 'horizontal' | 'vertical'
}

export function Road({ position, width, length, direction }: RoadProps) {
  const weatherMode = useCityStore((state) => state.weatherMode)
  const timeOfDay = useCityStore((state) => state.timeOfDay)
  const planeWidth = direction === 'horizontal' ? length : width
  const planeHeight = direction === 'horizontal' ? width : length
  const isRain = weatherMode === 'rain'
  const isNight = timeOfDay === 'night'
  const dashPositions = useMemo(() => {
    const positions: number[] = []
    for (let value = -length / 2 + 0.7; value < length / 2; value += 1.35) {
      if (Math.abs(value - 5) < 1.25 || Math.abs(value + 5) < 1.25) continue
      positions.push(value)
    }
    return positions
  }, [length])

  const dashSize: [number, number] = direction === 'horizontal' ? [0.66, 0.045] : [0.045, 0.66]
  const edgeSize: [number, number] = direction === 'horizontal' ? [length, 0.025] : [0.025, length]
  const edgeOffset = width / 2 - 0.08

  return (
    <group position={position}>
      {/* Main road surface */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.001, 0]} receiveShadow>
        <planeGeometry args={[planeWidth, planeHeight]} />
        <meshStandardMaterial
          color={isRain ? '#1d292f' : isNight ? '#111a24' : '#35424a'}
          roughness={isRain ? 0.76 : 0.9}
          metalness={isRain ? 0.18 : 0.06}
        />
      </mesh>

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.002, 0]}>
        <planeGeometry args={[planeWidth, planeHeight]} />
        <meshBasicMaterial
          color="#4e7a8d"
          transparent
          opacity={isRain ? 0.07 : 0.012}
          depthWrite={false}
        />
      </mesh>

      {dashPositions.map((offset) => (
        <mesh
          key={offset}
          rotation={[-Math.PI / 2, 0, 0]}
          position={direction === 'horizontal' ? [offset, 0.004, 0] : [0, 0.004, offset]}
        >
          <planeGeometry args={dashSize} />
          <meshBasicMaterial color={isNight ? '#81909b' : '#eee8d8'} transparent opacity={isRain ? 0.62 : 0.82} />
        </mesh>
      ))}

      {[-edgeOffset, edgeOffset].map((offset) => (
        <mesh
          key={offset}
          rotation={[-Math.PI / 2, 0, 0]}
          position={direction === 'horizontal' ? [0, 0.003, offset] : [offset, 0.003, 0]}
        >
          <planeGeometry args={edgeSize} />
          <meshBasicMaterial color={isNight ? '#40515f' : '#d0c4aa'} transparent opacity={isNight ? 0.52 : 0.72} />
        </mesh>
      ))}
    </group>
  )
}
