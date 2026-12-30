import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useCityStore } from '../../store/useCityStore'

export function DioramaLandmarks() {
  const timeOfDay = useCityStore((state) => state.timeOfDay)
  const weatherMode = useCityStore((state) => state.weatherMode)
  const activeEvent = useCityStore((state) => state.activeEvent)
  const isSimulationRunning = useCityStore((state) => state.isSimulationRunning)
  const simulationSpeed = useCityStore((state) => state.simulationSpeed)
  const ferrisRef = useRef<THREE.Group>(null)
  const isNight = timeOfDay === 'night'
  const lightsOn = isNight && activeEvent !== 'powerOutage'
  const rainDim = weatherMode === 'rain' ? 0.78 : 1

  useFrame((_, delta) => {
    if (!isSimulationRunning || !ferrisRef.current) return
    ferrisRef.current.rotation.z += delta * 0.08 * Math.min(simulationSpeed, 3)
  })

  const facade = (day: string, night = '#17242c') => isNight ? night : new THREE.Color(day).multiplyScalar(rainDim)
  const glass = isNight ? '#0c2430' : weatherMode === 'rain' ? '#527987' : '#89bfd0'

  return (
    <group>
      {/* Civic / police headquarters */}
      <group position={[-36, 0.1, 4]}>
        <mesh position={[0, 1.55, 0]} castShadow>
          <boxGeometry args={[6.2, 3.1, 5]} />
          <meshStandardMaterial color={facade('#d7d2c2')} roughness={0.62} metalness={0.12} />
        </mesh>
        <mesh position={[0, 1.45, 2.52]}>
          <boxGeometry args={[4.2, 1.35, 0.08]} />
          <meshStandardMaterial color={glass} emissive="#357c94" emissiveIntensity={lightsOn ? 0.8 : 0.08} />
        </mesh>
        <mesh position={[0, 3.18, 0]}>
          <boxGeometry args={[4.8, 0.18, 3.7]} />
          <meshStandardMaterial color={facade('#7393a2', '#283b45')} roughness={0.48} metalness={0.48} />
        </mesh>
        <mesh position={[0, 2.62, 2.59]} rotation={[0, 0, Math.PI / 4]}>
          <octahedronGeometry args={[0.32, 0]} />
          <meshStandardMaterial color="#f3d36f" emissive="#d5a72d" emissiveIntensity={lightsOn ? 1.8 : 0.3} toneMapped={!lightsOn} />
        </mesh>
        <mesh position={[0, 0.25, 3.2]}>
          <boxGeometry args={[3.2, 0.14, 1.1]} />
          <meshStandardMaterial color={facade('#8aa3aa')} roughness={0.72} />
        </mesh>
      </group>

      {/* Fire station */}
      <group position={[-36, 0.1, 12]}>
        <mesh position={[0, 1.55, 0]} castShadow>
          <boxGeometry args={[7, 3.1, 5]} />
          <meshStandardMaterial color={facade('#d7b398', '#2d2425')} roughness={0.64} metalness={0.1} />
        </mesh>
        {[-2.1, 0, 2.1].map((x) => (
          <mesh key={x} position={[x, 1.12, 2.53]}>
            <boxGeometry args={[1.7, 1.85, 0.08]} />
            <meshStandardMaterial color={isNight ? '#342b2d' : '#eee7d8'} roughness={0.5} metalness={0.24} />
          </mesh>
        ))}
        <mesh position={[0, 2.68, 2.58]}>
          <boxGeometry args={[6.1, 0.26, 0.1]} />
          <meshStandardMaterial color="#b95e50" emissive="#7e2924" emissiveIntensity={lightsOn ? 0.55 : 0.06} />
        </mesh>
        <group position={[-2.7, 3.8, -1.35]}>
          <mesh position={[0, 0.65, 0]}>
            <boxGeometry args={[1.15, 1.3, 1.15]} />
            <meshStandardMaterial color={facade('#c97b65', '#38282a')} roughness={0.58} />
          </mesh>
          <mesh position={[0, 1.36, 0]}>
            <coneGeometry args={[0.82, 0.55, 4]} />
            <meshStandardMaterial color="#a34f49" roughness={0.52} />
          </mesh>
        </group>
      </group>

      {/* School and courtyard */}
      <group position={[-27, 0.12, -24]}>
        <mesh position={[0, 1.45, 0]} castShadow>
          <boxGeometry args={[9, 2.9, 5.8]} />
          <meshStandardMaterial color={facade('#dfc77d', '#2d2b25')} roughness={0.72} />
        </mesh>
        <mesh position={[0, 3.02, 0]}>
          <boxGeometry args={[9.5, 0.22, 6.2]} />
          <meshStandardMaterial color={facade('#b86d56', '#35272a')} roughness={0.65} />
        </mesh>
        {[-3, -1, 1, 3].map((x) => (
          <mesh key={x} position={[x, 1.58, 2.93]}>
            <boxGeometry args={[1.1, 0.82, 0.06]} />
            <meshStandardMaterial color={glass} emissive="#4e9caf" emissiveIntensity={lightsOn ? 0.55 : 0.04} />
          </mesh>
        ))}
        <mesh position={[0, 0.13, 4.7]}>
          <boxGeometry args={[7.4, 0.12, 2.3]} />
          <meshStandardMaterial color={facade('#76a46d', '#15261b')} roughness={0.9} />
        </mesh>
      </group>

      {/* Shopping gallery */}
      <group position={[1, 0.1, -35]}>
        <mesh position={[0, 2.05, 0]} castShadow>
          <boxGeometry args={[12, 4.1, 7]} />
          <meshStandardMaterial color={facade('#d8cfb8')} roughness={0.58} metalness={0.18} />
        </mesh>
        <mesh position={[0, 1.65, 3.53]}>
          <boxGeometry args={[9.6, 2.25, 0.08]} />
          <meshStandardMaterial color={glass} emissive="#3b8296" emissiveIntensity={lightsOn ? 0.7 : 0.08} roughness={0.2} metalness={0.48} />
        </mesh>
        {[-3.2, 0, 3.2].map((x, index) => (
          <mesh key={x} position={[x, 2.85, 3.65]}>
            <boxGeometry args={[2.5, 0.36, 0.72]} />
            <meshStandardMaterial color={['#d87961', '#e0b45c', '#70a7a0'][index]} roughness={0.55} />
          </mesh>
        ))}
        {[-3.6, 0, 3.6].map((x) => (
          <mesh key={x} position={[x, 4.28, 0]}>
            <boxGeometry args={[1.35, 0.42, 1.5]} />
            <meshStandardMaterial color={facade('#89989a')} roughness={0.62} metalness={0.46} />
          </mesh>
        ))}
      </group>

      {/* Gas station */}
      <group position={[15, 0.12, -34]}>
        <mesh position={[-2.7, 1.25, 0]}>
          <boxGeometry args={[3.4, 2.5, 4.8]} />
          <meshStandardMaterial color={facade('#eee1c6')} roughness={0.58} />
        </mesh>
        <mesh position={[-2.7, 1.28, 2.43]}>
          <boxGeometry args={[2.5, 1.4, 0.06]} />
          <meshStandardMaterial color={glass} />
        </mesh>
        <mesh position={[2.2, 2.25, 0]}>
          <boxGeometry args={[6.6, 0.24, 5.2]} />
          <meshStandardMaterial color={facade('#f0d26d', '#3a3124')} roughness={0.48} metalness={0.32} />
        </mesh>
        {[-0.1, 2.3, 4.5].map((x, index) => (
          <group key={x} position={[x, 0.65, 0]}>
            <mesh>
              <boxGeometry args={[0.45, 1.3, 0.65]} />
              <meshStandardMaterial color={index === 1 ? '#d7685a' : '#e8e2d5'} roughness={0.45} metalness={0.25} />
            </mesh>
            <mesh position={[0, 0.18, 0.34]}>
              <boxGeometry args={[0.25, 0.3, 0.03]} />
              <meshStandardMaterial color="#17262d" emissive="#438b9c" emissiveIntensity={lightsOn ? 0.8 : 0.08} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Museum / arts hall */}
      <group position={[26, 0.12, -18]}>
        <mesh position={[0, 1.85, 0]} castShadow>
          <boxGeometry args={[8.4, 3.7, 6]} />
          <meshStandardMaterial color={facade('#e5dfd0')} roughness={0.64} metalness={0.12} />
        </mesh>
        <mesh position={[0, 3.88, 0]}>
          <boxGeometry args={[6.2, 0.36, 4.4]} />
          <meshStandardMaterial color={facade('#8cb0b0', '#2d4245')} roughness={0.45} metalness={0.42} />
        </mesh>
        {[-2.8, -1.4, 0, 1.4, 2.8].map((x) => (
          <mesh key={x} position={[x, 1.45, 3.08]}>
            <cylinderGeometry args={[0.14, 0.18, 2.7, 8]} />
            <meshStandardMaterial color={facade('#f0eadc')} roughness={0.68} />
          </mesh>
        ))}
        <mesh position={[0, 0.28, 3.5]}>
          <boxGeometry args={[6.8, 0.16, 1.2]} />
          <meshStandardMaterial color={facade('#a9a99f')} roughness={0.8} />
        </mesh>
      </group>

      {/* Sports court */}
      <group position={[27, 0.13, -30]}>
        <mesh receiveShadow>
          <boxGeometry args={[11, 0.16, 7]} />
          <meshStandardMaterial color={isNight ? '#183027' : weatherMode === 'rain' ? '#486b5b' : '#5f9b73'} roughness={0.84} />
        </mesh>
        <mesh position={[0, 0.1, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[1.35, 1.4, 32]} />
          <meshBasicMaterial color="#f1e4c7" />
        </mesh>
        {[-5.35, 5.35].map((x) => (
          <group key={x} position={[x, 0, 0]}>
            <mesh position={[0, 1.35, 0]}>
              <boxGeometry args={[0.08, 2.7, 0.08]} />
              <meshStandardMaterial color="#e6e0d3" roughness={0.55} metalness={0.5} />
            </mesh>
            <mesh position={[x < 0 ? 0.35 : -0.35, 2.52, 0]} rotation={[0, 0, Math.PI / 2]}>
              <torusGeometry args={[0.28, 0.035, 6, 16]} />
              <meshStandardMaterial color="#d36d4f" roughness={0.5} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Fountain plaza */}
      <group position={[18, 0.14, -17]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <circleGeometry args={[3.2, 24]} />
          <meshStandardMaterial color={isNight ? '#3b4548' : '#c9c2ae'} roughness={0.78} />
        </mesh>
        <mesh position={[0, 0.22, 0]}>
          <cylinderGeometry args={[1.25, 1.4, 0.4, 20]} />
          <meshStandardMaterial color={isNight ? '#41515a' : '#a8b7b5'} roughness={0.62} />
        </mesh>
        <mesh position={[0, 0.44, 0]}>
          <cylinderGeometry args={[1.05, 1.05, 0.08, 20]} />
          <meshStandardMaterial color={isNight ? '#154352' : '#56a7bb'} emissive="#287e94" emissiveIntensity={lightsOn ? 0.65 : 0.08} roughness={0.2} metalness={0.34} />
        </mesh>
        <mesh position={[0, 1.05, 0]}>
          <coneGeometry args={[0.18, 1.35, 12]} />
          <meshStandardMaterial color={isNight ? '#6abed0' : '#d8f3f4'} emissive="#51b4c6" emissiveIntensity={lightsOn ? 1.1 : 0.04} transparent opacity={0.78} />
        </mesh>
      </group>

      {/* Waterfront leisure wheel */}
      <group position={[36, 0.2, -35]}>
        <mesh position={[0, 0.08, 0]} receiveShadow>
          <boxGeometry args={[7.6, 0.16, 4.4]} />
          <meshStandardMaterial color={isNight ? '#28343a' : '#c9c0aa'} roughness={0.76} />
        </mesh>
        {[-2.4, 2.4].map((x) => (
          <mesh key={x} position={[x, 3.2, 0]} rotation={[0, 0, x < 0 ? -0.28 : 0.28]}>
            <boxGeometry args={[0.18, 6.3, 0.22]} />
            <meshStandardMaterial color={isNight ? '#53666f' : '#e5ded0'} roughness={0.45} metalness={0.58} />
          </mesh>
        ))}
        <group ref={ferrisRef} position={[0, 5.2, 0]}>
          <mesh>
            <torusGeometry args={[3.4, 0.14, 8, 32]} />
            <meshStandardMaterial color={isNight ? '#6bd8e9' : '#e9dfca'} emissive="#45c4da" emissiveIntensity={lightsOn ? 1.4 : 0.04} metalness={0.58} roughness={0.38} />
          </mesh>
          {Array.from({ length: 8 }, (_, index) => {
            const angle = index * Math.PI / 4
            return (
              <group key={index} position={[Math.cos(angle) * 3.4, Math.sin(angle) * 3.4, 0]}>
                <mesh>
                  <boxGeometry args={[0.65, 0.72, 0.72]} />
                  <meshStandardMaterial color={['#d87262', '#e1b75f', '#73a9a0', '#86a9c1'][index % 4]} emissive="#3b7380" emissiveIntensity={lightsOn ? 0.45 : 0} roughness={0.48} />
                </mesh>
              </group>
            )
          })}
        </group>
      </group>
    </group>
  )
}
