import { useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useCityStore } from '../../store/useCityStore'

const bridgeSupports: Array<[number, number]> = [
  [38, 4], [45, 4], [52, 4], [59, 4], [66, 4],
  [43, -14], [49, -14], [55, -14],
  [20, 12], [27, 12], [34, 12],
]

const accentPositions: Array<[number, number, number]> = [
  [38, 0.55, -20], [38, 0.55, -14], [38, 0.55, -8], [38, 0.55, -2],
  [38, 0.55, 8], [38, 0.55, 14], [38, 0.55, 20], [38, 0.55, 26],
  [39, 2.55, 3.25], [45, 2.55, 3.25], [51, 2.55, 3.25], [57, 2.55, 3.25], [63, 2.55, 3.25],
  [43, 1.9, -14], [49, 1.9, -14], [55, 1.9, -14],
]

export function Waterfront() {
  const timeOfDay = useCityStore((state) => state.timeOfDay)
  const weatherMode = useCityStore((state) => state.weatherMode)
  const isSimulationRunning = useCityStore((state) => state.isSimulationRunning)
  const simulationSpeed = useCityStore((state) => state.simulationSpeed)
  const waterRef = useRef<THREE.Group>(null)
  const waterPhase = useRef(0)
  const accentRef = useRef<THREE.InstancedMesh>(null)
  const isNight = timeOfDay === 'night'

  const accentMatrices = useMemo(
    () => accentPositions.map(([x, y, z]) => new THREE.Matrix4().compose(
      new THREE.Vector3(x, y, z),
      new THREE.Quaternion(),
      new THREE.Vector3(0.1, 0.08, 0.1),
    )),
    [],
  )

  useLayoutEffect(() => {
    const mesh = accentRef.current
    if (!mesh) return
    accentMatrices.forEach((matrix, index) => mesh.setMatrixAt(index, matrix))
    mesh.instanceMatrix.needsUpdate = true
    mesh.computeBoundingSphere()
  }, [accentMatrices])

  useFrame((_, delta) => {
    if (!waterRef.current || !isSimulationRunning) return
    const speed = Math.min(simulationSpeed, 3)
    waterPhase.current += delta * (0.15 + speed * 0.035)
    waterRef.current.position.y = -0.07 + Math.sin(waterPhase.current) * 0.022
  })

  const waterColor = isNight
    ? '#03141f'
    : weatherMode === 'rain'
      ? '#315b66'
      : weatherMode === 'fog'
        ? '#789a9d'
        : '#2d8395'
  const asphalt = isNight ? '#111a20' : weatherMode === 'rain' ? '#28343a' : '#3c4950'

  return (
    <group>
      <group ref={waterRef} position={[0, -0.07, 0]}>
        <mesh position={[61, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={-2}>
          <planeGeometry args={[40, 112, 1, 1]} />
          <meshStandardMaterial
            color={waterColor}
            emissive={isNight ? '#041621' : '#062b36'}
            emissiveIntensity={isNight ? 0.3 : 0.16}
            roughness={weatherMode === 'rain' ? 0.3 : 0.22}
            metalness={0.5}
            transparent
            opacity={weatherMode === 'fog' ? 0.66 : 0.88}
            depthWrite
          />
        </mesh>
        {[49, 57, 66, 75].map((x, index) => (
          <mesh key={x} position={[x, 0.014 + index * 0.002, -2 + index * 5]} rotation={[-Math.PI / 2, 0, index * 0.015]}>
            <planeGeometry args={[0.045, 90]} />
            <meshBasicMaterial color="#69c1d0" transparent opacity={isNight ? 0.035 : 0.07} depthWrite={false} />
          </mesh>
        ))}
      </group>

      <mesh position={[38.5, 0.13, 1]} receiveShadow>
        <boxGeometry args={[6.2, 0.22, 62]} />
        <meshStandardMaterial color={isNight ? '#131c20' : weatherMode === 'rain' ? '#747b76' : '#b5ae9d'} roughness={0.84} metalness={0.12} />
      </mesh>
      <mesh position={[41.48, 0.31, 1]}>
        <boxGeometry args={[0.08, 0.48, 62]} />
        <meshStandardMaterial color={isNight ? '#51616a' : '#8a9b9c'} roughness={0.5} metalness={0.74} />
      </mesh>

      {[-24, -27, -30].map((z) => (
        <group key={z} position={[45, 0.08, z]}>
          <mesh>
            <boxGeometry args={[8, 0.18, 0.62]} />
            <meshStandardMaterial color={isNight ? '#465158' : '#9a8971'} roughness={0.72} metalness={0.34} />
          </mesh>
          {[1.4, 4.2, 7].map((offset) => (
            <mesh key={offset} position={[-4 + offset, -0.28, 0]}>
              <cylinderGeometry args={[0.055, 0.07, 0.72, 6]} />
              <meshStandardMaterial color="#303b40" roughness={0.76} metalness={0.36} />
            </mesh>
          ))}
        </group>
      ))}

      <group position={[50, 2.05, 4]}>
        <mesh receiveShadow>
          <boxGeometry args={[38, 0.42, 2.5]} />
          <meshStandardMaterial color={asphalt} roughness={weatherMode === 'rain' ? 0.48 : 0.76} metalness={0.22} />
        </mesh>
        <mesh position={[0, 0.23, 0]}>
          <boxGeometry args={[36, 0.025, 0.05]} />
          <meshBasicMaterial color="#a0a9a8" transparent opacity={0.52} />
        </mesh>
        {[-1.18, 1.18].map((z) => (
          <mesh key={z} position={[0, 0.48, z]}>
            <boxGeometry args={[38, 0.55, 0.1]} />
            <meshStandardMaterial color="#46545c" roughness={0.46} metalness={0.66} />
          </mesh>
        ))}
      </group>

      <group position={[49, 1.42, -14]}>
        <mesh>
          <boxGeometry args={[18, 0.3, 1.7]} />
          <meshStandardMaterial color={isNight ? '#34434a' : '#bdaf92'} roughness={0.62} metalness={0.42} />
        </mesh>
        {[-0.78, 0.78].map((z) => (
          <mesh key={z} position={[0, 0.55, z]}>
            <boxGeometry args={[18, 0.75, 0.06]} />
            <meshStandardMaterial color="#59707a" roughness={0.35} metalness={0.72} />
          </mesh>
        ))}
      </group>

      <group position={[25, 2.28, 12]}>
        <mesh receiveShadow>
          <boxGeometry args={[22, 0.38, 2.4]} />
          <meshStandardMaterial color={asphalt} roughness={0.7} metalness={0.2} />
        </mesh>
        {[-1.1, 1.1].map((z) => (
          <mesh key={z} position={[0, 0.42, z]}>
            <boxGeometry args={[22, 0.45, 0.08]} />
            <meshStandardMaterial color="#45545d" metalness={0.64} roughness={0.5} />
          </mesh>
        ))}
      </group>

      {bridgeSupports.map(([x, z], index) => {
        const isFlyover = index >= 8
        return (
          <mesh key={`${x}-${z}`} position={[x, isFlyover ? 1.1 : 0.85, z]}>
            <cylinderGeometry args={[0.28, 0.38, isFlyover ? 2.2 : 1.7, 8]} />
            <meshStandardMaterial color={isNight ? '#39474e' : '#a9a396'} roughness={0.72} metalness={0.25} />
          </mesh>
        )
      })}

      <instancedMesh ref={accentRef} args={[undefined, undefined, accentPositions.length]}>
        <sphereGeometry args={[1, 7, 5]} />
        <meshStandardMaterial
          color={isNight ? '#8deaff' : '#527b86'}
          emissive="#36c4df"
          emissiveIntensity={isNight ? 2.4 : 0.18}
          toneMapped={!isNight}
        />
      </instancedMesh>

      {[-23, -17, -11, 11, 17, 23].map((z) => (
        <group key={z} position={[39.6, 0.35, z]}>
          <mesh>
            <boxGeometry args={[0.08, 0.7, 0.08]} />
            <meshStandardMaterial color="#43535c" metalness={0.68} roughness={0.42} />
          </mesh>
          <mesh position={[0, 0.38, 0]}>
            <sphereGeometry args={[0.07, 7, 5]} />
            <meshStandardMaterial color="#b4ebf3" emissive="#43c6dc" emissiveIntensity={isNight ? 2 : 0.2} toneMapped={!isNight} />
          </mesh>
        </group>
      ))}
    </group>
  )
}
