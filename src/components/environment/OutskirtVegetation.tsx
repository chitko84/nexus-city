import { useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useCityStore } from '../../store/useCityStore'
import { terrainHeightAt } from './terrainUtils'

const clusterCenters: Array<[number, number]> = [
  [-39, 13],
  [-25, 34],
  [34, 29],
  [40, -13],
  [-32, -31],
]

const treePositions = clusterCenters.flatMap(([centerX, centerZ], clusterIndex) =>
  Array.from({ length: 6 }).map((_, treeIndex) => {
    const angle = treeIndex * 2.31 + clusterIndex * 0.73
    const radius = 1.5 + (treeIndex % 3) * 1.25
    return {
      x: centerX + Math.cos(angle) * radius,
      z: centerZ + Math.sin(angle) * radius,
      scale: 0.72 + ((treeIndex * 5 + clusterIndex) % 6) * 0.1,
      rotation: angle * 0.61,
    }
  }),
)

export function OutskirtVegetation() {
  const timeOfDay = useCityStore((state) => state.timeOfDay)
  const weatherMode = useCityStore((state) => state.weatherMode)
  const trunkRef = useRef<THREE.InstancedMesh>(null)
  const foliageRef = useRef<THREE.InstancedMesh>(null)
  const isNight = timeOfDay === 'night'

  const [trunkMatrices, foliageMatrices] = useMemo(() => {
    const trunks: THREE.Matrix4[] = []
    const foliage: THREE.Matrix4[] = []

    for (const tree of treePositions) {
      const groundHeight = terrainHeightAt(tree.x, tree.z)
      const rotation = new THREE.Quaternion().setFromAxisAngle(
        THREE.Object3D.DEFAULT_UP,
        tree.rotation,
      )
      trunks.push(
        new THREE.Matrix4().compose(
          new THREE.Vector3(tree.x, groundHeight + tree.scale * 0.38, tree.z),
          rotation,
          new THREE.Vector3(tree.scale * 0.1, tree.scale * 0.76, tree.scale * 0.1),
        ),
      )
      foliage.push(
        new THREE.Matrix4().compose(
          new THREE.Vector3(tree.x, groundHeight + tree.scale * 1.15, tree.z),
          rotation,
          new THREE.Vector3(tree.scale * 0.55, tree.scale * 1.05, tree.scale * 0.55),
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

  const foliageColor = isNight
    ? '#091711'
    : weatherMode === 'rain'
      ? '#173228'
      : weatherMode === 'fog'
        ? '#657b6d'
        : '#407a54'

  return (
    <group>
      <instancedMesh ref={trunkRef} args={[undefined, undefined, treePositions.length]}>
        <cylinderGeometry args={[1, 1, 1, 5]} />
        <meshStandardMaterial color="#493523" roughness={1} />
      </instancedMesh>
      <instancedMesh ref={foliageRef} args={[undefined, undefined, treePositions.length]}>
        <coneGeometry args={[1, 1, 6]} />
        <meshStandardMaterial color={foliageColor} roughness={1} flatShading />
      </instancedMesh>
    </group>
  )
}
