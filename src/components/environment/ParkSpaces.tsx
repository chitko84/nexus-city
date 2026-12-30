import { useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useCityStore } from '../../store/useCityStore'
import { terrainHeightAt } from './terrainUtils'

const parks = [
  { position: [-21, 3] as [number, number], scale: [4.6, 3.1] as [number, number], rotation: 0.28 },
  { position: [21, 7] as [number, number], scale: [4.2, 2.8] as [number, number], rotation: -0.42 },
  { position: [3, 21] as [number, number], scale: [5.1, 3.2] as [number, number], rotation: 0.12 },
]

const parkTrees = parks.flatMap((park, parkIndex) =>
  Array.from({ length: 4 }).map((_, treeIndex) => {
    const angle = park.rotation + treeIndex * 1.61 + parkIndex * 0.38
    const radius = 1.25 + (treeIndex % 2) * 0.75
    return {
      x: park.position[0] + Math.cos(angle) * radius,
      z: park.position[1] + Math.sin(angle) * radius,
      scale: 0.72 + ((treeIndex + parkIndex) % 3) * 0.12,
      rotation: angle,
    }
  }),
)

export function ParkSpaces() {
  const timeOfDay = useCityStore((state) => state.timeOfDay)
  const weatherMode = useCityStore((state) => state.weatherMode)
  const trunkRef = useRef<THREE.InstancedMesh>(null)
  const foliageRef = useRef<THREE.InstancedMesh>(null)
  const isNight = timeOfDay === 'night'

  const [trunkMatrices, foliageMatrices] = useMemo(() => {
    const trunks: THREE.Matrix4[] = []
    const foliage: THREE.Matrix4[] = []

    for (const tree of parkTrees) {
      const ground = terrainHeightAt(tree.x, tree.z)
      const rotation = new THREE.Quaternion().setFromAxisAngle(THREE.Object3D.DEFAULT_UP, tree.rotation)
      trunks.push(
        new THREE.Matrix4().compose(
          new THREE.Vector3(tree.x, ground + tree.scale * 0.32, tree.z),
          rotation,
          new THREE.Vector3(tree.scale * 0.09, tree.scale * 0.64, tree.scale * 0.09),
        ),
      )
      foliage.push(
        new THREE.Matrix4().compose(
          new THREE.Vector3(tree.x, ground + tree.scale * 0.95, tree.z),
          rotation,
          new THREE.Vector3(tree.scale * 0.48, tree.scale * 0.82, tree.scale * 0.48),
        ),
      )
    }

    return [trunks, foliage]
  }, [])

  useLayoutEffect(() => {
    const trunks = trunkRef.current
    const foliage = foliageRef.current
    if (!trunks || !foliage) return
    trunkMatrices.forEach((matrix, index) => trunks.setMatrixAt(index, matrix))
    foliageMatrices.forEach((matrix, index) => foliage.setMatrixAt(index, matrix))
    trunks.instanceMatrix.needsUpdate = true
    foliage.instanceMatrix.needsUpdate = true
    trunks.computeBoundingSphere()
    foliage.computeBoundingSphere()
  }, [foliageMatrices, trunkMatrices])

  const parkColor = isNight
    ? '#0b1913'
    : weatherMode === 'rain'
      ? '#3f6a50'
      : weatherMode === 'fog'
        ? '#6d8474'
        : '#5d966a'

  return (
    <group>
      {parks.map((park) => {
        const [x, z] = park.position
        const ground = terrainHeightAt(x, z)
        return (
          <group key={`${x}-${z}`} position={[x, ground + 0.025, z]} rotation={[0, park.rotation, 0]}>
            <mesh rotation={[-Math.PI / 2, 0, 0]} scale={[park.scale[0], park.scale[1], 1]} receiveShadow>
              <circleGeometry args={[1, 24]} />
              <meshStandardMaterial color={parkColor} roughness={0.98} />
            </mesh>
            <mesh position={[0, 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[park.scale[0] * 1.55, 0.3]} />
              <meshStandardMaterial color={isNight ? '#26302f' : '#d2c9ae'} roughness={0.92} />
            </mesh>
          </group>
        )
      })}

      <instancedMesh ref={trunkRef} args={[undefined, undefined, parkTrees.length]}>
        <cylinderGeometry args={[1, 1, 1, 5]} />
        <meshStandardMaterial color="#4d3826" roughness={1} />
      </instancedMesh>
      <instancedMesh ref={foliageRef} args={[undefined, undefined, parkTrees.length]}>
        <coneGeometry args={[1, 1, 6]} />
        <meshStandardMaterial color={isNight ? '#0c1c15' : '#3f8058'} roughness={1} flatShading />
      </instancedMesh>
    </group>
  )
}
