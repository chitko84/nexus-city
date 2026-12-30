import { useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useCityStore } from '../../store/useCityStore'

const benchPositions: Array<{ position: [number, number, number]; rotation: number }> = [
  { position: [3.45, 0.18, -8], rotation: 0 },
  { position: [-3.45, 0.18, 8], rotation: Math.PI },
  { position: [-8, 0.18, 3.48], rotation: Math.PI / 2 },
  { position: [8, 0.18, -3.48], rotation: -Math.PI / 2 },
]

const bollardPositions: Array<[number, number]> = [
  [-3.65, -3.5], [-1.4, -3.65], [1.4, -3.65], [3.65, -3.5],
  [-3.65, 3.5], [-1.4, 3.65], [1.4, 3.65], [3.65, 3.5],
  [-6.35, -3.55], [-6.35, 3.55], [6.35, -3.55], [6.35, 3.55],
]

const stopLines: Array<{ position: [number, number, number]; size: [number, number] }> = [
  { position: [-5, 0.009, -6], size: [1.18, 0.055] },
  { position: [5, 0.009, -6], size: [1.18, 0.055] },
  { position: [-5, 0.009, 4], size: [1.18, 0.055] },
  { position: [5, 0.009, 4], size: [1.18, 0.055] },
  { position: [-6, 0.01, -5], size: [0.055, 1.18] },
  { position: [-6, 0.01, 5], size: [0.055, 1.18] },
  { position: [4, 0.01, -5], size: [0.055, 1.18] },
  { position: [4, 0.01, 5], size: [0.055, 1.18] },
]

export function StreetDetails() {
  const timeOfDay = useCityStore((state) => state.timeOfDay)
  const activeEvent = useCityStore((state) => state.activeEvent)
  const bollardRef = useRef<THREE.InstancedMesh>(null)
  const capRef = useRef<THREE.InstancedMesh>(null)
  const isNight = timeOfDay === 'night'

  const bollardMatrices = useMemo(
    () =>
      bollardPositions.map(([x, z]) =>
        new THREE.Matrix4().compose(
          new THREE.Vector3(x, 0.18, z),
          new THREE.Quaternion(),
          new THREE.Vector3(0.055, 0.32, 0.055),
        ),
      ),
    [],
  )
  const capMatrices = useMemo(
    () =>
      bollardPositions.map(([x, z]) =>
        new THREE.Matrix4().compose(
          new THREE.Vector3(x, 0.35, z),
          new THREE.Quaternion(),
          new THREE.Vector3(0.07, 0.045, 0.07),
        ),
      ),
    [],
  )

  useLayoutEffect(() => {
    const bollards = bollardRef.current
    const caps = capRef.current
    if (!bollards || !caps) return
    bollardMatrices.forEach((matrix, index) => bollards.setMatrixAt(index, matrix))
    capMatrices.forEach((matrix, index) => caps.setMatrixAt(index, matrix))
    bollards.instanceMatrix.needsUpdate = true
    caps.instanceMatrix.needsUpdate = true
    bollards.computeBoundingSphere()
    caps.computeBoundingSphere()
  }, [bollardMatrices, capMatrices])

  const westBlackout = activeEvent === 'powerOutage'

  return (
    <group>
      {stopLines.map((line, index) => (
        <mesh key={index} position={line.position} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={line.size} />
          <meshBasicMaterial color="#aab5ba" transparent opacity={0.58} />
        </mesh>
      ))}

      {benchPositions.map((bench, index) => (
        <group key={index} position={bench.position} rotation={[0, bench.rotation, 0]}>
          <mesh position={[0, 0.08, 0]}>
            <boxGeometry args={[0.8, 0.09, 0.28]} />
            <meshStandardMaterial color="#40505a" roughness={0.68} metalness={0.42} />
          </mesh>
          <mesh position={[0, 0.3, -0.11]} rotation={[-0.1, 0, 0]}>
            <boxGeometry args={[0.8, 0.34, 0.07]} />
            <meshStandardMaterial color="#31414b" roughness={0.72} metalness={0.36} />
          </mesh>
        </group>
      ))}

      <instancedMesh ref={bollardRef} args={[undefined, undefined, bollardMatrices.length]}>
        <cylinderGeometry args={[1, 1, 1, 8]} />
        <meshStandardMaterial color="#384953" roughness={0.48} metalness={0.68} />
      </instancedMesh>
      <instancedMesh ref={capRef} args={[undefined, undefined, capMatrices.length]}>
        <sphereGeometry args={[1, 8, 6]} />
        <meshStandardMaterial
          color="#7fd9ed"
          emissive="#37b8d5"
          emissiveIntensity={isNight && !westBlackout ? 1.7 : westBlackout ? 0 : 0.24}
          toneMapped={false}
        />
      </instancedMesh>

      {[
        { x: -6.62, z: -1.6, rotation: 0, powered: !westBlackout },
        { x: 6.62, z: 1.6, rotation: Math.PI, powered: true },
      ].map((shelter) => (
        <group key={shelter.x} position={[shelter.x, 0, shelter.z]} rotation={[0, shelter.rotation, 0]}>
          <mesh position={[0, 0.95, 0]}>
            <boxGeometry args={[0.08, 1.8, 1.35]} />
            <meshStandardMaterial color="#20313c" transparent opacity={0.62} roughness={0.2} metalness={0.5} />
          </mesh>
          <mesh position={[0.28, 1.87, 0]}>
            <boxGeometry args={[0.64, 0.08, 1.5]} />
            <meshStandardMaterial color="#40525e" roughness={0.52} metalness={0.62} />
          </mesh>
          <mesh position={[0.1, 1.78, 0]}>
            <boxGeometry args={[0.09, 0.035, 0.82]} />
            <meshStandardMaterial
              color="#91e3ef"
              emissive="#38bdd2"
              emissiveIntensity={shelter.powered && isNight ? 1.8 : 0.16}
              toneMapped={false}
            />
          </mesh>
        </group>
      ))}

      {[
        [-3.35, -1.8],
        [3.35, 1.8],
        [-1.8, 3.35],
        [1.8, -3.35],
      ].map(([x, z]) => (
        <mesh key={`${x}-${z}`} position={[x, 0.27, z]}>
          <boxGeometry args={[0.38, 0.54, 0.3]} />
          <meshStandardMaterial color="#2b3b45" roughness={0.72} metalness={0.4} />
        </mesh>
      ))}
    </group>
  )
}
