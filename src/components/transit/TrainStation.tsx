import { useCityStore } from '../../store/useCityStore'

export function TrainStation() {
  const timeOfDay = useCityStore((state) => state.timeOfDay)
  const activeEvent = useCityStore((state) => state.activeEvent)
  const isNight = timeOfDay === 'night'
  const lightsOn = isNight && activeEvent !== 'powerOutage'

  return (
    <group>
      {[-18, 18].map((side) => (
        <group key={side} position={[-18, 0, 19 + side * 0.09]}>
          <mesh position={[0, 0.34, 0]} receiveShadow>
            <boxGeometry args={[24, 0.38, 1.75]} />
            <meshStandardMaterial color={isNight ? '#3a464c' : '#b7b1a3'} roughness={0.78} metalness={0.24} />
          </mesh>
          <mesh position={[0, 2.25, 0]}>
            <boxGeometry args={[21, 0.16, 1.9]} />
            <meshStandardMaterial color={isNight ? '#405b66' : '#7ea9b0'} transparent opacity={0.76} roughness={0.22} metalness={0.58} />
          </mesh>
          {[-9, -3, 3, 9].map((x) => (
            <mesh key={x} position={[x, 1.25, 0]}>
              <cylinderGeometry args={[0.07, 0.09, 2.3, 6]} />
              <meshStandardMaterial color={isNight ? '#63727a' : '#d7d1c4'} roughness={0.38} metalness={0.74} />
            </mesh>
          ))}
          {[-7, 0, 7].map((x) => (
            <mesh key={x} position={[x, 2.12, 0]}>
              <boxGeometry args={[2.2, 0.04, 0.18]} />
              <meshStandardMaterial
                color={lightsOn ? '#c8f5ff' : '#52646b'}
                emissive="#65d7ea"
                emissiveIntensity={lightsOn ? 1.9 : 0.08}
                toneMapped={!lightsOn}
              />
            </mesh>
          ))}
        </group>
      ))}

      <group position={[-18, 0, 23.3]}>
        <mesh position={[0, 1.55, 0]}>
          <boxGeometry args={[11, 3.1, 4.6]} />
          <meshStandardMaterial color={isNight ? '#24343e' : '#9aaeb2'} roughness={0.48} metalness={0.46} />
        </mesh>
        <mesh position={[0, 1.4, -2.33]}>
          <boxGeometry args={[7.4, 1.9, 0.08]} />
          <meshStandardMaterial color="#163847" emissive="#0f5366" emissiveIntensity={lightsOn ? 0.8 : 0.12} roughness={0.2} metalness={0.5} />
        </mesh>
        <mesh position={[0, 2.75, -2.39]}>
          <boxGeometry args={[4.8, 0.38, 0.06]} />
          <meshStandardMaterial color="#91e8f5" emissive="#35bfd6" emissiveIntensity={lightsOn ? 2 : 0.4} toneMapped={!lightsOn} />
        </mesh>
        <mesh position={[0, 3.2, 0]}>
          <boxGeometry args={[11.6, 0.16, 5]} />
          <meshStandardMaterial color={isNight ? '#43545d' : '#d5cebd'} roughness={0.44} metalness={0.68} />
        </mesh>
      </group>
    </group>
  )
}
