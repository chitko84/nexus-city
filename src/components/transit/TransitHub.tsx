import { useCityStore } from '../../store/useCityStore'

export function TransitHub() {
  const timeOfDay = useCityStore((state) => state.timeOfDay)
  const activeEvent = useCityStore((state) => state.activeEvent)
  const isNight = timeOfDay === 'night'
  const lightsOn = timeOfDay === 'night' && activeEvent !== 'powerOutage'

  return (
    <group position={[-1, 0.08, 27]}>
      <mesh position={[0, 0.06, 0]} receiveShadow>
        <boxGeometry args={[12, 0.12, 7]} />
        <meshStandardMaterial color={isNight ? '#232e33' : '#aaa99e'} roughness={0.84} metalness={0.18} />
      </mesh>
      <mesh position={[4.3, 1.25, 0]}>
        <boxGeometry args={[3.2, 2.5, 6]} />
        <meshStandardMaterial color={isNight ? '#2d414b' : '#8eabb1'} roughness={0.52} metalness={0.46} />
      </mesh>
      <mesh position={[4.3, 1.5, -3.04]}>
        <boxGeometry args={[2.35, 0.78, 0.08]} />
        <meshStandardMaterial color="#164455" emissive="#175c6e" emissiveIntensity={lightsOn ? 1.1 : 0.2} />
      </mesh>

      {[-4, -1.6, 0.8].map((x) => (
        <group key={x} position={[x, 0, 0]}>
          <mesh position={[0, 2, 0]}>
            <boxGeometry args={[2, 0.13, 6]} />
            <meshStandardMaterial color={isNight ? '#3b5965' : '#7fadb5'} transparent opacity={0.78} roughness={0.24} metalness={0.56} />
          </mesh>
          {[-2.5, 2.5].map((z) => (
            <mesh key={z} position={[0, 1, z]}>
              <boxGeometry args={[0.08, 2, 0.08]} />
              <meshStandardMaterial color="#596a72" metalness={0.7} roughness={0.38} />
            </mesh>
          ))}
          <mesh position={[0, 1.86, 0]}>
            <boxGeometry args={[1.4, 0.045, 3.8]} />
            <meshStandardMaterial color="#c7f1f5" emissive="#5bd1df" emissiveIntensity={lightsOn ? 1.5 : 0.12} toneMapped={!lightsOn} />
          </mesh>
        </group>
      ))}

      {[-4, -1.6, 0.8].map((x, index) => (
        <group key={`bus-${x}`} position={[x, 0.2, index % 2 === 0 ? 0.3 : -0.5]}>
          <mesh position={[0, 0.36, 0]}>
            <boxGeometry args={[1.1, 0.72, 3.2]} />
            <meshStandardMaterial color={['#167d77', '#b17a42', '#376f96'][index]} roughness={0.42} metalness={0.4} />
          </mesh>
          <mesh position={[0, 0.5, -0.2]}>
            <boxGeometry args={[1.12, 0.3, 2.55]} />
            <meshStandardMaterial color="#08151d" emissive="#123744" emissiveIntensity={lightsOn ? 0.65 : 0.12} />
          </mesh>
        </group>
      ))}
    </group>
  )
}
