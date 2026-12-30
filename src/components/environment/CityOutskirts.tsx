import { useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useCityStore } from '../../store/useCityStore'
import { terrainHeightAt } from './terrainUtils'

interface OutskirtStructure {
  position: [number, number]
  scale: [number, number, number]
  rotation: number
}

const structures: OutskirtStructure[] = [
  { position: [-28, -15], scale: [5.5, 2.4, 3.8], rotation: 0.18 },
  { position: [-34, -8], scale: [7.5, 1.8, 4.8], rotation: -0.12 },
  { position: [-27, 13], scale: [3.6, 5.2, 3.2], rotation: 0.28 },
  { position: [-34, 19], scale: [4.2, 3.7, 3.6], rotation: -0.36 },
  { position: [-18, 31], scale: [6.8, 2.1, 4.3], rotation: 0.42 },
  { position: [-6, 27], scale: [3.2, 4.5, 3], rotation: -0.18 },
  { position: [9, 30], scale: [4.1, 5.8, 3.5], rotation: 0.22 },
  { position: [27, 18], scale: [6.5, 2.2, 4.5], rotation: -0.31 },
  { position: [33, 9], scale: [3.5, 4.2, 3.2], rotation: 0.38 },
  { position: [29, -7], scale: [4.4, 6.1, 3.8], rotation: -0.2 },
  { position: [35, -17], scale: [8.2, 2, 5.1], rotation: 0.14 },
  { position: [19, -30], scale: [3.8, 4.7, 3.3], rotation: -0.4 },
  { position: [4, -29], scale: [5.7, 2.5, 4], rotation: 0.25 },
  { position: [-14, -32], scale: [3.5, 5.4, 3.2], rotation: -0.16 },
  { position: [-41, -4], scale: [2.8, 7.2, 2.5], rotation: 0.1 },
  { position: [-39, 27], scale: [5.8, 2.6, 4.4], rotation: -0.28 },
  { position: [-23, 40], scale: [3.1, 6.7, 2.7], rotation: 0.36 },
  { position: [-3, 38], scale: [7.1, 2.2, 4.6], rotation: -0.14 },
  { position: [20, 39], scale: [3.4, 7.5, 3], rotation: 0.22 },
  { position: [39, 24], scale: [6.4, 2.5, 4.2], rotation: -0.4 },
  { position: [42, 1], scale: [3, 6.3, 2.8], rotation: 0.32 },
  { position: [43, -30], scale: [7.8, 2.1, 5], rotation: -0.2 },
  { position: [25, -41], scale: [3.2, 7, 2.9], rotation: 0.28 },
  { position: [-4, -40], scale: [5.9, 3.1, 4], rotation: -0.34 },
  { position: [-31, -39], scale: [3.4, 6.1, 3], rotation: 0.18 },
]

const industrialStacks: Array<[number, number, number]> = [
  [-37, -18, 5.8],
  [-33, -21, 4.4],
  [37, -27, 5.1],
  [34, -31, 3.9],
]

const facadePalettes = {
  downtown: ['#5f7888', '#6f8998', '#596f78', '#718087'],
  residential: ['#c8b99f', '#d7ccb5', '#b98e72', '#9bb4bd', '#cfb96f'],
  commercial: ['#6d9695', '#668ba4', '#aa9d8d', '#d4c7ad', '#a87069'],
  industrial: ['#777d7d', '#667986', '#806c5c', '#6e777d', '#a07559'],
}

const roofPalette = ['#68747a', '#d4cdbd', '#43545d', '#a97862', '#78909a']

export function CityOutskirts() {
  const timeOfDay = useCityStore((state) => state.timeOfDay)
  const weatherMode = useCityStore((state) => state.weatherMode)
  const activeEvent = useCityStore((state) => state.activeEvent)
  const buildingMeshRef = useRef<THREE.InstancedMesh>(null)
  const roofMeshRef = useRef<THREE.InstancedMesh>(null)
  const windowMeshRef = useRef<THREE.InstancedMesh>(null)
  const isNight = timeOfDay === 'night'

  const [buildingMatrices, roofMatrices, windowMatrices] = useMemo(() => {
    const bases: THREE.Matrix4[] = []
    const roofs: THREE.Matrix4[] = []
    const windows: THREE.Matrix4[] = []

    for (const structure of structures) {
      const [x, z] = structure.position
      const [width, height, depth] = structure.scale
      const terrainHeight = terrainHeightAt(x, z)
      const rotation = new THREE.Quaternion().setFromAxisAngle(
        THREE.Object3D.DEFAULT_UP,
        structure.rotation,
      )

      bases.push(
        new THREE.Matrix4().compose(
          new THREE.Vector3(x, terrainHeight + height / 2, z),
          rotation,
          new THREE.Vector3(width, height, depth),
        ),
      )
      roofs.push(
        new THREE.Matrix4().compose(
          new THREE.Vector3(x, terrainHeight + height + 0.06, z),
          rotation,
          new THREE.Vector3(width * 1.04, 0.12, depth * 1.04),
        ),
      )
      windows.push(
        new THREE.Matrix4().compose(
          new THREE.Vector3(x, terrainHeight + height * 0.58, z + depth / 2 + 0.04),
          rotation,
          new THREE.Vector3(width * 0.62, Math.max(0.4, height * 0.3), 0.06),
        ),
      )
    }

    return [bases, roofs, windows]
  }, [])

  useLayoutEffect(() => {
    const buildingMesh = buildingMeshRef.current
    const roofMesh = roofMeshRef.current
    const windowMesh = windowMeshRef.current
    if (!buildingMesh || !roofMesh || !windowMesh) return

    buildingMatrices.forEach((matrix, index) => {
      buildingMesh.setMatrixAt(index, matrix)
      const [x, z] = structures[index].position
      const district = z > 24 ? 'commercial' : x < -20 ? 'residential' : z < -20 ? 'industrial' : 'downtown'
      const districtPalette = facadePalettes[district]
      const dayColor = new THREE.Color(districtPalette[index % districtPalette.length])
      const color = isNight ? dayColor.multiplyScalar(0.42).lerp(new THREE.Color('#263743'), 0.3) : weatherMode === 'rain' ? dayColor.multiplyScalar(0.72) : dayColor
      buildingMesh.setColorAt(index, color)
    })
    roofMatrices.forEach((matrix, index) => {
      roofMesh.setMatrixAt(index, matrix)
      const dayRoof = new THREE.Color(roofPalette[index % roofPalette.length])
      roofMesh.setColorAt(index, isNight ? dayRoof.multiplyScalar(0.42).lerp(new THREE.Color('#31414a'), 0.35) : dayRoof)
    })
    windowMatrices.forEach((matrix, index) => {
      windowMesh.setMatrixAt(index, matrix)
      windowMesh.setColorAt(index, new THREE.Color(index % 3 === 0 ? '#f5ce8f' : '#9fd8e2'))
    })
    buildingMesh.instanceMatrix.needsUpdate = true
    roofMesh.instanceMatrix.needsUpdate = true
    windowMesh.instanceMatrix.needsUpdate = true
    if (buildingMesh.instanceColor) buildingMesh.instanceColor.needsUpdate = true
    if (roofMesh.instanceColor) roofMesh.instanceColor.needsUpdate = true
    if (windowMesh.instanceColor) windowMesh.instanceColor.needsUpdate = true
    buildingMesh.computeBoundingSphere()
    roofMesh.computeBoundingSphere()
    windowMesh.computeBoundingSphere()
  }, [buildingMatrices, isNight, roofMatrices, weatherMode, windowMatrices])

  return (
    <group>
      <instancedMesh ref={buildingMeshRef} args={[undefined, undefined, structures.length]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial
          vertexColors
          roughness={0.78}
          metalness={0.2}
          emissive={isNight ? '#132a35' : '#000000'}
          emissiveIntensity={isNight ? 0.18 : 0}
        />
      </instancedMesh>
      <instancedMesh ref={roofMeshRef} args={[undefined, undefined, structures.length]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial vertexColors roughness={0.58} metalness={0.42} />
      </instancedMesh>
      <instancedMesh ref={windowMeshRef} args={[undefined, undefined, structures.length]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial vertexColors emissive={activeEvent === 'powerOutage' ? '#000000' : '#73b9c8'} emissiveIntensity={activeEvent === 'powerOutage' ? 0 : isNight ? 1.1 : 0.08} toneMapped={!isNight} roughness={0.3} />
      </instancedMesh>

      {industrialStacks.map(([x, z, height]) => (
        <group key={`${x}-${z}`} position={[x, terrainHeightAt(x, z), z]}>
          <mesh position={[0, height / 2, 0]}>
            <cylinderGeometry args={[0.34, 0.48, height, 7]} />
            <meshStandardMaterial color={isNight ? '#111923' : '#87918f'} roughness={0.72} metalness={0.32} />
          </mesh>
          <mesh position={[0, height + 0.04, 0]}>
            <cylinderGeometry args={[0.37, 0.37, 0.08, 7]} />
            <meshStandardMaterial
              color="#cb5960"
              emissive="#9f2730"
              emissiveIntensity={isNight ? 1.1 : 0.12}
              toneMapped={false}
            />
          </mesh>
        </group>
      ))}
    </group>
  )
}
