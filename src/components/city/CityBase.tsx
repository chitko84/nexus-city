import { Edges } from '@react-three/drei'
import { useCityStore } from '../../store/useCityStore'

const districtCenters: [number, number][] = [
  [-10, -10], [0, -10], [10, -10],
  [-10, 0], [0, 0], [10, 0],
  [-10, 10], [0, 10], [10, 10],
]

const nightDistrictColors = [
  '#121f27', '#101b24', '#142129',
  '#101c23', '#0d1820', '#111d25',
  '#142229', '#101c24', '#121f28',
]

const dayDistrictColors = [
  '#9ba29b', '#a9aa9d', '#8fa3a4',
  '#a5a294', '#b3ad9d', '#93a7a0',
  '#9aa69a', '#aaa79c', '#8f9fa2',
]

export function CityBase() {
  const timeOfDay = useCityStore((state) => state.timeOfDay)
  const weatherMode = useCityStore((state) => state.weatherMode)
  const isNight = timeOfDay === 'night'
  const districtColors = isNight || weatherMode === 'rain' ? nightDistrictColors : dayDistrictColors

  return (
    <group>
      <mesh position={[0, -0.1, 0]} receiveShadow>
        <boxGeometry args={[34, 0.18, 34]} />
        <meshStandardMaterial color={isNight ? '#0b141c' : weatherMode === 'rain' ? '#4b5658' : '#777f7a'} roughness={0.9} metalness={0.08} />
        <Edges color={isNight ? '#111f29' : '#687b7b'} threshold={20} />
      </mesh>

      {districtCenters.map(([x, z], index) => (
        <mesh key={`${x}-${z}`} position={[x, -0.004, z]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[8.05, 8.05]} />
          <meshStandardMaterial
            color={districtColors[index]}
            roughness={index === 4 ? 0.78 : 0.9}
            metalness={index === 4 ? 0.14 : 0.06}
          />
        </mesh>
      ))}
    </group>
  )
}
