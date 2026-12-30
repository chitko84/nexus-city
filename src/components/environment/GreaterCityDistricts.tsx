import { useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useCityStore } from '../../store/useCityStore'

interface OuterBuilding {
  x: number
  z: number
  width: number
  height: number
  depth: number
  palette: number
}

const palette = ['#7fa9b8', '#e0d5bd', '#9ab78d', '#d89b72', '#b6bdc0', '#d8b765', '#bd8175', '#8eb8b0']
const nightPalette = ['#294956', '#484e4f', '#385245', '#55413a', '#3d4c53', '#554a33', '#513b3d', '#315050']

const outerBuildings: OuterBuilding[] = [
  // Northern skyline and university quarter.
  { x: -43, z: 43, width: 5, height: 8, depth: 5, palette: 1 },
  { x: -35, z: 47, width: 4, height: 11, depth: 4, palette: 2 },
  { x: -27, z: 45, width: 5, height: 7, depth: 4, palette: 4 },
  { x: -18, z: 48, width: 4, height: 13, depth: 4, palette: 0 },
  { x: -9, z: 46, width: 5, height: 9, depth: 5, palette: 1 },
  { x: 1, z: 49, width: 5, height: 15, depth: 5, palette: 7 },
  { x: 11, z: 46, width: 4, height: 11, depth: 4, palette: 4 },
  { x: 21, z: 49, width: 5, height: 17, depth: 5, palette: 0 },
  { x: 31, z: 45, width: 6, height: 10, depth: 5, palette: 1 },
  { x: 41, z: 48, width: 4, height: 13, depth: 4, palette: 5 },
  // Western residential garden district.
  { x: -49, z: 29, width: 5, height: 5, depth: 5, palette: 2 },
  { x: -58, z: 27, width: 4, height: 4, depth: 4, palette: 1 },
  { x: -51, z: 17, width: 6, height: 7, depth: 5, palette: 6 },
  { x: -60, z: 15, width: 5, height: 5, depth: 4, palette: 3 },
  { x: -50, z: 6, width: 4, height: 6, depth: 4, palette: 0 },
  { x: -59, z: 3, width: 6, height: 4, depth: 5, palette: 2 },
  { x: -50, z: -8, width: 5, height: 7, depth: 5, palette: 1 },
  { x: -60, z: -10, width: 4, height: 5, depth: 4, palette: 5 },
  { x: -50, z: -20, width: 6, height: 6, depth: 5, palette: 7 },
  { x: -59, z: -24, width: 5, height: 4, depth: 5, palette: 2 },
  { x: -48, z: -33, width: 5, height: 8, depth: 5, palette: 3 },
  { x: -59, z: -37, width: 6, height: 5, depth: 4, palette: 1 },
  // Southern commercial, hotel, and entertainment belt.
  { x: -36, z: -47, width: 6, height: 9, depth: 5, palette: 6 },
  { x: -26, z: -51, width: 5, height: 12, depth: 5, palette: 0 },
  { x: -16, z: -48, width: 7, height: 7, depth: 5, palette: 1 },
  { x: -5, z: -53, width: 5, height: 14, depth: 5, palette: 5 },
  { x: 6, z: -49, width: 7, height: 8, depth: 5, palette: 7 },
  { x: 17, z: -53, width: 5, height: 12, depth: 5, palette: 3 },
  { x: 28, z: -49, width: 6, height: 9, depth: 5, palette: 0 },
  { x: 38, z: -53, width: 5, height: 15, depth: 5, palette: 4 },
  // Eastern waterfront skyline and port offices.
  { x: 43, z: -38, width: 5, height: 11, depth: 4, palette: 1 },
  { x: 50, z: -31, width: 4, height: 8, depth: 4, palette: 0 },
  { x: 45, z: -21, width: 5, height: 14, depth: 4, palette: 7 },
  { x: 50, z: -9, width: 4, height: 10, depth: 4, palette: 5 },
  { x: 45, z: 12, width: 5, height: 13, depth: 4, palette: 0 },
  { x: 50, z: 20, width: 4, height: 8, depth: 4, palette: 1 },
  { x: 44, z: 31, width: 5, height: 12, depth: 5, palette: 7 },
  { x: 52, z: 39, width: 6, height: 7, depth: 5, palette: 3 },
  // Secondary infill for a denser, layered silhouette.
  { x: -40, z: 34, width: 3, height: 6, depth: 3, palette: 5 },
  { x: -31, z: 36, width: 4, height: 8, depth: 3, palette: 0 },
  { x: -14, z: 38, width: 3, height: 7, depth: 3, palette: 6 },
  { x: 7, z: 38, width: 4, height: 10, depth: 4, palette: 2 },
  { x: -41, z: -40, width: 4, height: 6, depth: 4, palette: 2 },
  { x: -20, z: -40, width: 4, height: 8, depth: 4, palette: 4 },
  { x: 12, z: -41, width: 4, height: 9, depth: 4, palette: 1 },
  { x: 32, z: -40, width: 4, height: 7, depth: 4, palette: 6 },
]

const arterialPoints = [
  new THREE.Vector3(-63, 0.16, -32), new THREE.Vector3(-66, 0.16, -5),
  new THREE.Vector3(-61, 0.16, 26), new THREE.Vector3(-43, 0.16, 45),
  new THREE.Vector3(-11, 0.16, 55), new THREE.Vector3(24, 0.16, 54),
  new THREE.Vector3(50, 0.16, 42), new THREE.Vector3(56, 0.16, 18),
]

const parks: Array<[number, number, number, number]> = [
  [-55, 37, 7, 4], [-55, -2, 6, 4], [-43, -47, 6, 4],
  [-12, 52, 7, 3.5], [31, 52, 6, 3.5], [45, -45, 5, 3],
]

export function GreaterCityDistricts() {
  const timeOfDay = useCityStore((state) => state.timeOfDay)
  const weatherMode = useCityStore((state) => state.weatherMode)
  const activeEvent = useCityStore((state) => state.activeEvent)
  const bodyRef = useRef<THREE.InstancedMesh>(null)
  const roofRef = useRef<THREE.InstancedMesh>(null)
  const windowRef = useRef<THREE.InstancedMesh>(null)
  const arterialRoadRef = useRef<THREE.InstancedMesh>(null)
  const arterialMarkRef = useRef<THREE.InstancedMesh>(null)
  const isNight = timeOfDay === 'night'
  const blackout = activeEvent === 'powerOutage'

  const matrices = useMemo(() => {
    const quaternion = new THREE.Quaternion()
    return outerBuildings.map((building) => ({
      body: new THREE.Matrix4().compose(
        new THREE.Vector3(building.x, building.height / 2 + 0.12, building.z),
        quaternion,
        new THREE.Vector3(building.width, building.height, building.depth),
      ),
      roof: new THREE.Matrix4().compose(
        new THREE.Vector3(building.x, building.height + 0.28, building.z),
        quaternion,
        new THREE.Vector3(building.width * 0.65, 0.42, building.depth * 0.66),
      ),
      window: new THREE.Matrix4().compose(
        new THREE.Vector3(building.x, building.height * 0.57, building.z + building.depth / 2 + 0.03),
        quaternion,
        new THREE.Vector3(building.width * 0.64, Math.max(0.5, building.height * 0.3), 0.06),
      ),
    }))
  }, [])

  useLayoutEffect(() => {
    const meshes = [bodyRef.current, roofRef.current, windowRef.current]
    meshes.forEach((mesh, meshIndex) => {
      if (!mesh) return
      matrices.forEach((matrix, index) => {
        mesh.setMatrixAt(index, meshIndex === 0 ? matrix.body : meshIndex === 1 ? matrix.roof : matrix.window)
        const building = outerBuildings[index]
        const color = meshIndex === 0
          ? (isNight ? nightPalette[building.palette] : palette[building.palette])
          : meshIndex === 1
            ? (isNight ? '#31434b' : '#e2dac7')
            : (index % 3 === 0 ? '#ffd89b' : '#bdebf0')
        mesh.setColorAt(index, new THREE.Color(color))
      })
      mesh.instanceMatrix.needsUpdate = true
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
      mesh.computeBoundingSphere()
    })
  }, [isNight, matrices])

  const roadColor = isNight ? '#111a20' : weatherMode === 'rain' ? '#29363b' : '#465158'
  const surfaceColor = isNight ? '#10191a' : weatherMode === 'rain' ? '#5c6963' : '#9ca59b'
  const arterial = useMemo(() => new THREE.CatmullRomCurve3(arterialPoints, false, 'catmullrom', 0.35), [])
  const arterialMatrices = useMemo(() => {
    const road: THREE.Matrix4[] = []
    const markings: THREE.Matrix4[] = []
    const divisions = 52
    for (let index = 0; index < divisions; index += 1) {
      const start = arterial.getPoint(index / divisions)
      const end = arterial.getPoint((index + 1) / divisions)
      const midpoint = start.clone().add(end).multiplyScalar(0.5)
      const length = start.distanceTo(end) + 0.16
      const rotation = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, Math.atan2(end.x - start.x, end.z - start.z), 0))
      road.push(new THREE.Matrix4().compose(midpoint, rotation, new THREE.Vector3(2.9, 0.11, length)))
      if (index % 2 === 0) {
        markings.push(new THREE.Matrix4().compose(
          midpoint.clone().setY(0.225), rotation, new THREE.Vector3(0.055, 0.012, length * 0.65),
        ))
      }
    }
    return [road, markings]
  }, [arterial])

  useLayoutEffect(() => {
    const targets = [arterialRoadRef.current, arterialMarkRef.current]
    targets.forEach((mesh, targetIndex) => {
      if (!mesh) return
      arterialMatrices[targetIndex].forEach((matrix, index) => mesh.setMatrixAt(index, matrix))
      mesh.instanceMatrix.needsUpdate = true
      mesh.computeBoundingSphere()
    })
  }, [arterialMatrices])

  return (
    <group>
      {[
        [-52, 6, 25, 72], [-6, 48, 72, 17], [4, -49, 88, 18], [46, 6, 14, 82],
      ].map(([x, z, width, depth], index) => (
        <mesh key={index} position={[x, 0.035, z]} receiveShadow>
          <boxGeometry args={[width, 0.1, depth]} />
          <meshStandardMaterial color={surfaceColor} roughness={0.91} metalness={0.05} />
        </mesh>
      ))}

      <instancedMesh ref={arterialRoadRef} args={[undefined, undefined, arterialMatrices[0].length]} receiveShadow>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color={roadColor} roughness={weatherMode === 'rain' ? 0.52 : 0.82} metalness={0.15} />
      </instancedMesh>
      <instancedMesh ref={arterialMarkRef} args={[undefined, undefined, arterialMatrices[1].length]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshBasicMaterial color={isNight ? '#879397' : '#f1e6c8'} transparent opacity={0.68} />
      </instancedMesh>

      {[
        [-52, 0, 2.8, 72], [0, 47, 84, 2.8], [0, -48, 90, 2.8], [45, 3, 2.8, 82],
        [-28, 39, 45, 2.3], [-31, -39, 42, 2.3], [18, 39, 43, 2.3], [22, -39, 40, 2.3],
      ].map(([x, z, width, depth], index) => (
        <group key={index} position={[x, 0.13, z]}>
          <mesh receiveShadow>
            <boxGeometry args={[width, 0.11, depth]} />
            <meshStandardMaterial color={roadColor} roughness={weatherMode === 'rain' ? 0.5 : 0.84} metalness={0.16} />
          </mesh>
          <mesh position={[0, 0.065, 0]}>
            <boxGeometry args={width > depth ? [width * 0.92, 0.012, 0.055] : [0.055, 0.012, depth * 0.92]} />
            <meshBasicMaterial color={isNight ? '#839096' : '#f2e5c5'} transparent opacity={0.7} />
          </mesh>
        </group>
      ))}

      {parks.map(([x, z, width, depth], index) => (
        <group key={`${x}-${z}`} position={[x, 0.12, z]}>
          <mesh rotation={[-Math.PI / 2, 0, index * 0.18]} scale={[width, depth, 1]}>
            <circleGeometry args={[1, 20]} />
            <meshStandardMaterial color={isNight ? '#10251b' : weatherMode === 'rain' ? '#3d6b4d' : '#65a36f'} roughness={1} />
          </mesh>
          <mesh position={[0, 0.04, 0]} rotation={[-Math.PI / 2, 0, index * 0.42]} scale={[width * 0.86, 0.42, 1]}>
            <planeGeometry args={[1, 1]} />
            <meshStandardMaterial color={isNight ? '#4a4b45' : '#ded2b6'} roughness={0.92} />
          </mesh>
        </group>
      ))}

      <instancedMesh ref={bodyRef} args={[undefined, undefined, outerBuildings.length]} receiveShadow>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial vertexColors roughness={0.5} metalness={0.35} />
      </instancedMesh>
      <instancedMesh ref={roofRef} args={[undefined, undefined, outerBuildings.length]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial vertexColors roughness={0.42} metalness={0.48} />
      </instancedMesh>
      <instancedMesh ref={windowRef} args={[undefined, undefined, outerBuildings.length]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial
          vertexColors
          emissive={blackout ? '#000000' : '#7dcbd4'}
          emissiveIntensity={blackout ? 0 : isNight ? 1.25 : 0.12}
          toneMapped={!isNight}
          roughness={0.24}
          metalness={0.42}
        />
      </instancedMesh>

      {/* A compact northern civic plaza and southern festival lawn reinforce district identity. */}
      <group position={[-4, 0.16, 41]}>
        <mesh receiveShadow><cylinderGeometry args={[5.2, 5.2, 0.14, 16]} /><meshStandardMaterial color={isNight ? '#263035' : '#d5cbb6'} roughness={0.86} /></mesh>
        <mesh position={[0, 1.6, 0]}><cylinderGeometry args={[0.55, 0.8, 3.2, 8]} /><meshStandardMaterial color={isNight ? '#47616c' : '#78aab4'} metalness={0.48} roughness={0.38} /></mesh>
        <mesh position={[0, 3.35, 0]}><octahedronGeometry args={[0.82]} /><meshStandardMaterial color="#7fe3e8" emissive="#35bccc" emissiveIntensity={isNight ? 1.8 : 0.2} toneMapped={!isNight} /></mesh>
      </group>
    </group>
  )
}
