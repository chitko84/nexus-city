import { useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useCityStore } from '../../store/useCityStore'

interface DistrictBuilding {
  position: [number, number]
  size: [number, number, number]
  color: string
  window: string
}

const districtBuildings: DistrictBuilding[] = [
  { position: [18, -10], size: [3.4, 12, 3.4], color: '#17354a', window: '#80d9eb' },
  { position: [21, 0], size: [4, 15, 4], color: '#203544', window: '#b7e7ef' },
  { position: [18, 10], size: [3.5, 10, 3.5], color: '#12384a', window: '#6bd7df' },
  { position: [26, -12], size: [3.5, 9, 3.5], color: '#29404e', window: '#c6edf2' },
  { position: [28, 0], size: [4, 12, 3.6], color: '#173744', window: '#70d8db' },
  { position: [27, 12], size: [3, 8, 3.2], color: '#263b4a', window: '#a9e2ed' },
  { position: [-23, -11], size: [4, 6, 4], color: '#303842', window: '#f0c989' },
  { position: [-27, -5], size: [5, 4, 4], color: '#353b42', window: '#e8bb7b' },
  { position: [-23, 4], size: [4, 7, 4], color: '#293740', window: '#f3d49a' },
  { position: [-29, 7], size: [4, 5, 3.6], color: '#333d44', window: '#e4b976' },
  { position: [-22, 11], size: [5, 4, 4], color: '#2b3940', window: '#f0c58b' },
  { position: [-34, -27], size: [3, 3, 3], color: '#314039', window: '#e7c88d' },
  { position: [-29, -29], size: [4, 4, 3.5], color: '#2c3d39', window: '#f0cd93' },
  { position: [-10, -24], size: [5, 7, 4], color: '#243847', window: '#91dbe8' },
  { position: [-2, -26], size: [6, 5, 4.5], color: '#36414b', window: '#d7e7ea' },
  { position: [7, -25], size: [4, 9, 4], color: '#173748', window: '#71d0df' },
  { position: [13, -23], size: [5, 6, 4], color: '#3a4148', window: '#efc98d' },
  { position: [20, -24], size: [4, 8, 4], color: '#23394a', window: '#9adfea' },
  { position: [24, 26], size: [8, 3, 6], color: '#343c40', window: '#e2b66e' },
  { position: [32, 29], size: [6, 2.5, 7], color: '#3b4144', window: '#d99c5c' },
  { position: [28, 34], size: [7, 3, 5], color: '#2e3b40', window: '#edbd73' },
  { position: [17, 31], size: [6, 4, 5], color: '#33434b', window: '#9bcfd5' },
  { position: [-11, 25], size: [5, 6, 4], color: '#1c3a48', window: '#70d7e6' },
  { position: [-27, 27], size: [4, 5, 4], color: '#293c46', window: '#a2dde5' },
  { position: [34, -8], size: [4, 10, 3.5], color: '#133747', window: '#76d8e8' },
  { position: [34, 6], size: [5, 7, 4], color: '#263d49', window: '#e7d09c' },
]

const dioramaBuildingPalette = [
  '#7faabd', '#d1c7ae', '#91b7ad', '#d59b73', '#aeb7bd',
  '#e0d7bd', '#84a4b7', '#c68170', '#9eb985', '#d8b36d',
]

const roads: Array<{ position: [number, number]; size: [number, number]; vertical?: boolean }> = [
  { position: [-27, -5], size: [24, 1.6] },
  { position: [27, -5], size: [24, 1.6] },
  { position: [-5, -27], size: [1.6, 24], vertical: true },
  { position: [5, -27], size: [1.6, 24], vertical: true },
  { position: [-25, 8], size: [1.6, 30], vertical: true },
  { position: [20, 22], size: [1.6, 38], vertical: true },
  { position: [32, 9], size: [1.6, 34], vertical: true },
  { position: [0, -20], size: [38, 1.6] },
  { position: [-23, 14], size: [18, 1.6] },
  { position: [26, 18], size: [24, 1.6] },
]

const parks: Array<{ position: [number, number]; scale: [number, number] }> = [
  { position: [-35, -15], scale: [5, 3.5] },
  { position: [-17, -23], scale: [4.5, 3] },
  { position: [12, 24], scale: [4.5, 2.6] },
  { position: [35, 14], scale: [3.2, 5] },
]

const parkTrees = parks.flatMap((park, parkIndex) =>
  Array.from({ length: 5 }, (_, index) => ({
    x: park.position[0] + Math.sin(index * 2.37 + parkIndex) * park.scale[0] * 0.68,
    z: park.position[1] + Math.cos(index * 1.91 + parkIndex) * park.scale[1] * 0.64,
    scale: 0.7 + ((index + parkIndex) % 3) * 0.12,
  })),
)

export const METROPOLITAN_BUILDING_COUNT = districtBuildings.length

export function MetropolitanDistricts() {
  const timeOfDay = useCityStore((state) => state.timeOfDay)
  const weatherMode = useCityStore((state) => state.weatherMode)
  const activeEvent = useCityStore((state) => state.activeEvent)
  const buildingsRef = useRef<THREE.InstancedMesh>(null)
  const roofsRef = useRef<THREE.InstancedMesh>(null)
  const windowsRef = useRef<THREE.InstancedMesh>(null)
  const trunksRef = useRef<THREE.InstancedMesh>(null)
  const foliageRef = useRef<THREE.InstancedMesh>(null)
  const isNight = timeOfDay === 'night'
  const blackout = activeEvent === 'powerOutage'

  const [buildingMatrices, roofMatrices, windowMatrices, treeMatrices] = useMemo(() => {
    const quaternion = new THREE.Quaternion()
    const buildings: THREE.Matrix4[] = []
    const roofs: THREE.Matrix4[] = []
    const windows: THREE.Matrix4[] = []

    districtBuildings.forEach(({ position: [x, z], size: [width, height, depth] }) => {
      buildings.push(new THREE.Matrix4().compose(
        new THREE.Vector3(x, height / 2 + 0.08, z),
        quaternion,
        new THREE.Vector3(width, height, depth),
      ))
      roofs.push(new THREE.Matrix4().compose(
        new THREE.Vector3(x, height + 0.15, z),
        quaternion,
        new THREE.Vector3(width * 0.72, 0.18, depth * 0.72),
      ))
      windows.push(new THREE.Matrix4().compose(
        new THREE.Vector3(x, height * 0.56, z + depth / 2 + 0.012),
        quaternion,
        new THREE.Vector3(width * 0.66, Math.max(0.45, height * 0.3), 0.035),
      ))
    })

    const trunks: THREE.Matrix4[] = []
    const foliage: THREE.Matrix4[] = []
    parkTrees.forEach((tree) => {
      trunks.push(new THREE.Matrix4().compose(
        new THREE.Vector3(tree.x, 0.35 * tree.scale, tree.z),
        quaternion,
        new THREE.Vector3(0.09 * tree.scale, 0.7 * tree.scale, 0.09 * tree.scale),
      ))
      foliage.push(new THREE.Matrix4().compose(
        new THREE.Vector3(tree.x, 1.02 * tree.scale, tree.z),
        quaternion,
        new THREE.Vector3(0.48 * tree.scale, 0.78 * tree.scale, 0.48 * tree.scale),
      ))
    })
    return [buildings, roofs, windows, [trunks, foliage]]
  }, [])

  useLayoutEffect(() => {
    const targets = [buildingsRef.current, roofsRef.current, windowsRef.current]
    const matrixSets = [buildingMatrices, roofMatrices, windowMatrices]
    targets.forEach((mesh, targetIndex) => {
      if (!mesh) return
      matrixSets[targetIndex].forEach((matrix, index) => mesh.setMatrixAt(index, matrix))
      districtBuildings.forEach((building, index) => {
        const bodyColor = isNight
          ? new THREE.Color(building.color).lerp(new THREE.Color('#526773'), 0.34)
          : weatherMode === 'rain'
            ? new THREE.Color(dioramaBuildingPalette[index % dioramaBuildingPalette.length]).multiplyScalar(0.68)
            : dioramaBuildingPalette[index % dioramaBuildingPalette.length]
        mesh.setColorAt(index, new THREE.Color(
          targetIndex === 0 ? bodyColor : targetIndex === 1 ? (isNight ? '#52636b' : '#d8d0bd') : building.window,
        ))
      })
      mesh.instanceMatrix.needsUpdate = true
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
      mesh.computeBoundingSphere()
    })

    const treeTargets = [trunksRef.current, foliageRef.current]
    treeTargets.forEach((mesh, index) => {
      if (!mesh) return
      treeMatrices[index].forEach((matrix, matrixIndex) => mesh.setMatrixAt(matrixIndex, matrix))
      mesh.instanceMatrix.needsUpdate = true
      mesh.computeBoundingSphere()
    })
  }, [buildingMatrices, isNight, roofMatrices, treeMatrices, weatherMode, windowMatrices])

  const districtSurface = isNight ? '#0b141a' : weatherMode === 'rain' ? '#596260' : '#9ba097'
  const roadColor = isNight ? '#10171d' : weatherMode === 'rain' ? '#263239' : '#3b4850'

  return (
    <group>
      {[
        [-25, -3, 19, 30], [0, -25, 42, 16], [24, 0, 26, 36],
        [24, 29, 35, 18], [-20, 24, 32, 14], [-32, -26, 18, 16],
      ].map(([x, z, width, depth], index) => (
        <mesh key={index} position={[x, 0.015, z]} receiveShadow>
          <boxGeometry args={[width, 0.08, depth]} />
          <meshStandardMaterial
            color={districtSurface}
            roughness={0.9}
            metalness={index === 2 ? 0.14 : 0.05}
          />
        </mesh>
      ))}

      {roads.map((road, index) => (
        <group key={index} position={[road.position[0], 0.09, road.position[1]]}>
          <mesh receiveShadow>
            <boxGeometry args={[road.size[0], 0.045, road.size[1]]} />
            <meshStandardMaterial color={roadColor} roughness={weatherMode === 'rain' ? 0.55 : 0.82} metalness={0.18} />
          </mesh>
          <mesh position={[0, 0.025, 0]}>
            <boxGeometry args={road.vertical ? [0.045, 0.008, road.size[1] * 0.92] : [road.size[0] * 0.92, 0.008, 0.045]} />
            <meshBasicMaterial color={isNight ? '#7d8b91' : '#eee5cf'} transparent opacity={isNight ? 0.42 : 0.72} />
          </mesh>
        </group>
      ))}

      {parks.map((park, index) => (
        <mesh key={index} position={[park.position[0], 0.085, park.position[1]]} rotation={[-Math.PI / 2, 0, index * 0.31]} scale={[park.scale[0], park.scale[1], 1]}>
          <circleGeometry args={[1, 18]} />
          <meshStandardMaterial color={isNight ? '#0c2018' : weatherMode === 'rain' ? '#356044' : '#579064'} roughness={1} />
        </mesh>
      ))}

      <instancedMesh ref={buildingsRef} args={[undefined, undefined, districtBuildings.length]} castShadow receiveShadow>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial vertexColors roughness={0.46} metalness={0.52} />
      </instancedMesh>
      <instancedMesh ref={roofsRef} args={[undefined, undefined, districtBuildings.length]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial vertexColors roughness={0.38} metalness={0.66} />
      </instancedMesh>
      <instancedMesh ref={windowsRef} args={[undefined, undefined, districtBuildings.length]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial
          vertexColors
          emissive={blackout ? '#000000' : '#7bcbd7'}
          emissiveIntensity={blackout ? 0 : isNight ? 1.5 : 0.16}
          roughness={0.24}
          metalness={0.35}
          toneMapped={!isNight}
        />
      </instancedMesh>
      <instancedMesh ref={trunksRef} args={[undefined, undefined, parkTrees.length]}>
        <cylinderGeometry args={[1, 1, 1, 6]} />
        <meshStandardMaterial color="#4a3828" roughness={1} />
      </instancedMesh>
      <instancedMesh ref={foliageRef} args={[undefined, undefined, parkTrees.length]}>
        <coneGeometry args={[1, 1, 6]} />
        <meshStandardMaterial color={isNight ? '#0a1b14' : '#286047'} roughness={1} flatShading />
      </instancedMesh>
    </group>
  )
}
