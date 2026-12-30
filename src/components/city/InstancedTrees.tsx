import { useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'

interface InstancedTreesProps {
  positions: Array<[number, number, number]>
}

const trunkHeight = 0.5
const foliageHeight = 0.8

function matricesAt(
  positions: Array<[number, number, number]>,
  yOffset: number,
  scale: [number, number, number] = [1, 1, 1],
) {
  const quaternion = new THREE.Quaternion()
  const size = new THREE.Vector3(...scale)
  return positions.map(([x, y, z]) =>
    new THREE.Matrix4().compose(new THREE.Vector3(x, y + yOffset, z), quaternion, size),
  )
}

export function InstancedTrees({ positions }: InstancedTreesProps) {
  const baseRef = useRef<THREE.InstancedMesh>(null)
  const trunkRef = useRef<THREE.InstancedMesh>(null)
  const lowerFoliageRef = useRef<THREE.InstancedMesh>(null)
  const upperFoliageRef = useRef<THREE.InstancedMesh>(null)

  const matrixGroups = useMemo(
    () => [
      matricesAt(positions, 0.035),
      matricesAt(positions, trunkHeight / 2),
      matricesAt(positions, trunkHeight + foliageHeight / 2 - 0.1),
      matricesAt(positions, trunkHeight + foliageHeight * 0.72),
    ],
    [positions],
  )

  useLayoutEffect(() => {
    const refs = [baseRef.current, trunkRef.current, lowerFoliageRef.current, upperFoliageRef.current]
    refs.forEach((mesh, groupIndex) => {
      if (!mesh) return
      matrixGroups[groupIndex].forEach((matrix, index) => mesh.setMatrixAt(index, matrix))
      mesh.instanceMatrix.needsUpdate = true
      mesh.computeBoundingSphere()
    })
  }, [matrixGroups])

  return (
    <group>
      <instancedMesh ref={baseRef} args={[undefined, undefined, positions.length]} receiveShadow>
        <cylinderGeometry args={[0.23, 0.25, 0.07, 8]} />
        <meshStandardMaterial color="#2c3c43" roughness={0.86} metalness={0.08} />
      </instancedMesh>
      <instancedMesh ref={trunkRef} args={[undefined, undefined, positions.length]}>
        <cylinderGeometry args={[0.06, 0.06, trunkHeight, 6]} />
        <meshStandardMaterial color="#563822" roughness={0.92} />
      </instancedMesh>
      <instancedMesh ref={lowerFoliageRef} args={[undefined, undefined, positions.length]} castShadow>
        <coneGeometry args={[0.35, foliageHeight, 5]} />
        <meshStandardMaterial color="#14785f" roughness={0.82} metalness={0.02} />
      </instancedMesh>
      <instancedMesh ref={upperFoliageRef} args={[undefined, undefined, positions.length]}>
        <coneGeometry args={[0.252, foliageHeight * 0.62, 5]} />
        <meshStandardMaterial color="#1b9474" roughness={0.8} metalness={0.02} />
      </instancedMesh>
    </group>
  )
}
