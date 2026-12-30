import { useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useCityStore } from '../../store/useCityStore'

const sleeperCount = 44

export function Railway() {
  const timeOfDay = useCityStore((state) => state.timeOfDay)
  const sleeperRef = useRef<THREE.InstancedMesh>(null)
  const isNight = timeOfDay === 'night'

  const sleeperMatrices = useMemo(
    () => Array.from({ length: sleeperCount }, (_, index) => new THREE.Matrix4().compose(
      new THREE.Vector3(-43 + index * 2, 0.19, 19),
      new THREE.Quaternion(),
      new THREE.Vector3(1.35, 0.1, 2.4),
    )),
    [],
  )

  useLayoutEffect(() => {
    const mesh = sleeperRef.current
    if (!mesh) return
    sleeperMatrices.forEach((matrix, index) => mesh.setMatrixAt(index, matrix))
    mesh.instanceMatrix.needsUpdate = true
    mesh.computeBoundingSphere()
  }, [sleeperMatrices])

  return (
    <group>
      <mesh position={[0, 0.1, 19]} receiveShadow>
        <boxGeometry args={[88, 0.16, 3.2]} />
        <meshStandardMaterial color="#252d30" roughness={0.92} metalness={0.12} />
      </mesh>
      <instancedMesh ref={sleeperRef} args={[undefined, undefined, sleeperCount]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#4a4038" roughness={0.88} metalness={0.18} />
      </instancedMesh>
      {[-0.72, 0.72].map((offset) => (
        <mesh key={offset} position={[0, 0.32, 19 + offset]}>
          <boxGeometry args={[88, 0.12, 0.11]} />
          <meshStandardMaterial color="#778188" roughness={0.3} metalness={0.88} />
        </mesh>
      ))}
      {[-35, 10, 36].map((x, index) => (
        <group key={x} position={[x, 0.2, 17.5]}>
          <mesh position={[0, 0.85, 0]}>
            <cylinderGeometry args={[0.035, 0.05, 1.7, 6]} />
            <meshStandardMaterial color="#46545c" metalness={0.7} roughness={0.42} />
          </mesh>
          <mesh position={[0, 1.62, 0]}>
            <boxGeometry args={[0.24, 0.36, 0.18]} />
            <meshStandardMaterial color="#182127" roughness={0.5} metalness={0.62} />
          </mesh>
          <mesh position={[0, 1.68, -0.1]}>
            <sphereGeometry args={[0.07, 8, 6]} />
            <meshStandardMaterial
              color={index === 1 ? '#ffcc58' : '#60e29d'}
              emissive={index === 1 ? '#f0a72d' : '#2acb75'}
              emissiveIntensity={isNight ? 2.5 : 0.7}
              toneMapped={!isNight}
            />
          </mesh>
        </group>
      ))}
    </group>
  )
}
