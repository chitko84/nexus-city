import { useMemo } from 'react'
import * as THREE from 'three'
import { useCityStore } from '../../store/useCityStore'
import { terrainHeightAt } from './terrainUtils'

const grassPatches: Array<{ position: [number, number]; scale: [number, number] }> = [
  { position: [-30, -20], scale: [8, 5] },
  { position: [-24, 27], scale: [6, 9] },
  { position: [27, 24], scale: [9, 5] },
  { position: [34, -16], scale: [7, 4] },
  { position: [-41, 8], scale: [6, 10] },
  { position: [10, 38], scale: [11, 5] },
]

const terrainVariationPatches: Array<{ position: [number, number]; scale: [number, number]; rotation: number }> = [
  { position: [-50, -16], scale: [10, 5], rotation: 0.35 },
  { position: [-19, -46], scale: [8, 4], rotation: -0.28 },
  { position: [25, -49], scale: [12, 5], rotation: 0.18 },
  { position: [49, 18], scale: [9, 6], rotation: -0.46 },
  { position: [18, 51], scale: [11, 4], rotation: 0.52 },
  { position: [-47, 33], scale: [8, 5], rotation: -0.12 },
]

export function WorldTerrain() {
  const weatherMode = useCityStore((state) => state.weatherMode)
  const timeOfDay = useCityStore((state) => state.timeOfDay)
  const isNight = timeOfDay === 'night'

  const terrainGeometry = useMemo(() => {
    const geometry = new THREE.PlaneGeometry(340, 260, 52, 42)
    geometry.rotateX(-Math.PI / 2)
    const positions = geometry.attributes.position

    for (let index = 0; index < positions.count; index += 1) {
      positions.setY(index, terrainHeightAt(positions.getX(index), positions.getZ(index)))
    }

    positions.needsUpdate = true
    geometry.computeVertexNormals()
    return geometry
  }, [])

  const terrainColor = isNight
    ? '#07100f'
    : weatherMode === 'rain'
      ? '#3d514a'
      : weatherMode === 'fog'
        ? '#708078'
        : '#58735c'

  const apronColor = isNight ? '#0a1215' : weatherMode === 'rain' ? '#596763' : '#7e8982'
  const grassColor = isNight ? '#0b1713' : weatherMode === 'rain' ? '#365b47' : '#4f825d'

  return (
    <group>
      <mesh geometry={terrainGeometry} receiveShadow>
        <meshStandardMaterial color={terrainColor} roughness={0.96} metalness={0.02} />
      </mesh>

      <mesh position={[0, -0.125, 0]} receiveShadow>
        <cylinderGeometry args={[34, 34, 0.13, 12]} />
        <meshStandardMaterial color={apronColor} roughness={0.93} metalness={0.06} />
      </mesh>

      <mesh position={[0, -0.082, 0]} receiveShadow>
        <cylinderGeometry args={[25, 25, 0.105, 16]} />
        <meshStandardMaterial color={apronColor} roughness={0.91} metalness={0.07} />
      </mesh>

      {grassPatches.map(({ position: [x, z], scale }, index) => (
        <mesh
          key={`${x}-${z}`}
          position={[x, terrainHeightAt(x, z) + 0.018, z]}
          rotation={[-Math.PI / 2, 0, index * 0.47]}
          scale={[scale[0], scale[1], 1]}
        >
          <circleGeometry args={[1, 18]} />
          <meshStandardMaterial color={grassColor} roughness={1} metalness={0} />
        </mesh>
      ))}

      {terrainVariationPatches.map(({ position: [x, z], scale, rotation }) => (
        <mesh
          key={`${x}-${z}`}
          position={[x, terrainHeightAt(x, z) + 0.012, z]}
          rotation={[-Math.PI / 2, 0, rotation]}
          scale={[scale[0], scale[1], 1]}
        >
          <circleGeometry args={[1, 16]} />
          <meshStandardMaterial
            color={isNight ? '#0a1313' : weatherMode === 'rain' ? '#465955' : '#6d7d70'}
            roughness={1}
            metalness={0}
          />
        </mesh>
      ))}
    </group>
  )
}
