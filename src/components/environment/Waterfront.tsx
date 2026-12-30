import { useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useCityStore } from '../../store/useCityStore'

const bridgeSupports: Array<[number, number]> = [
  [43, -14], [49, -14], [55, -14],
]

const accentPositions: Array<[number, number, number]> = [
  [38, 0.55, -20], [38, 0.55, -14], [38, 0.55, -8], [38, 0.55, -2],
  [38, 0.55, 8], [38, 0.55, 14], [38, 0.55, 20], [38, 0.55, 26],
  [43, 1.9, -14], [49, 1.9, -14], [55, 1.9, -14],
]

export function Waterfront() {
  const timeOfDay = useCityStore((state) => state.timeOfDay)
  const weatherMode = useCityStore((state) => state.weatherMode)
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


  return (
    <group>
      <mesh position={[38.5, 0.13, 1]} receiveShadow>
        <boxGeometry args={[6.2, 0.22, 62]} />
        <meshStandardMaterial color={weatherMode === 'rain' ? '#747b76' : '#b5ae9d'} roughness={0.84} metalness={0.12} />
      </mesh>
      <mesh position={[41.48, 0.31, 1]}>
        <boxGeometry args={[0.08, 0.48, 62]} />
        <meshStandardMaterial color={'#8a9b9c'} roughness={0.5} metalness={0.74} />
      </mesh>

      {[-24, -27, -30].map((z) => (
        <group key={z} position={[45, 0.08, z]}>
          <mesh>
            <boxGeometry args={[8, 0.18, 0.62]} />
            <meshStandardMaterial color={'#9a8971'} roughness={0.72} metalness={0.34} />
          </mesh>
          {[1.4, 4.2, 7].map((offset) => (
            <mesh key={offset} position={[-4 + offset, -0.28, 0]}>
              <cylinderGeometry args={[0.055, 0.07, 0.72, 6]} />
              <meshStandardMaterial color="#303b40" roughness={0.76} metalness={0.36} />
            </mesh>
          ))}
        </group>
      ))}

      <group position={[49, 1.42, -14]}>
        <mesh>
          <boxGeometry args={[18, 0.3, 1.7]} />
          <meshStandardMaterial color={'#bdaf92'} roughness={0.62} metalness={0.42} />
        </mesh>
        {[-0.78, 0.78].map((z) => (
          <mesh key={z} position={[0, 0.55, z]}>
            <boxGeometry args={[18, 0.75, 0.06]} />
            <meshStandardMaterial color="#59707a" roughness={0.35} metalness={0.72} />
          </mesh>
        ))}
      </group>

      {bridgeSupports.map(([x, z]) => {
        return (
          <mesh key={`${x}-${z}`} position={[x, 0.65, z]}>
            <cylinderGeometry args={[0.28, 0.38, 1.7, 8]} />
            <meshStandardMaterial color={'#a9a396'} roughness={0.72} metalness={0.25} />
          </mesh>
        )
      })}

      <instancedMesh ref={accentRef} args={[undefined, undefined, accentPositions.length]}>
        <sphereGeometry args={[1, 7, 5]} />
        <meshStandardMaterial
          color={'#527b86'}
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
