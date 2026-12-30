import { useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useCityStore } from '../../store/useCityStore'
import { terrainHeightAt } from './terrainUtils'

interface HillDefinition {
  position: [number, number]
  scale: [number, number, number]
  rotation: number
}

const nearHills: HillDefinition[] = [
  { position: [-42, -27], scale: [12, 4.2, 8], rotation: 0.25 },
  { position: [-38, 26], scale: [10, 3.5, 13], rotation: -0.4 },
  { position: [38, 29], scale: [14, 4.7, 9], rotation: 0.52 },
  { position: [43, -23], scale: [11, 3.8, 14], rotation: -0.2 },
  { position: [-13, -43], scale: [13, 3.2, 8], rotation: 0.13 },
  { position: [18, 44], scale: [15, 4.1, 9], rotation: -0.35 },
]

const farHills: HillDefinition[] = [
  { position: [-55, 5], scale: [17, 5.5, 11], rotation: 0.34 },
  { position: [51, 9], scale: [14, 4.8, 18], rotation: -0.28 },
  { position: [-31, 46], scale: [17, 4.4, 10], rotation: 0.6 },
  { position: [35, -48], scale: [19, 5.2, 11], rotation: -0.46 },
]

function HillLayer({ hills, color, opacity }: { hills: HillDefinition[]; color: string; opacity: number }) {
  const meshRef = useRef<THREE.InstancedMesh>(null)
  const matrices = useMemo(
    () =>
      hills.flatMap((hill, hillIndex) => {
        const [x, z] = hill.position
        const quaternion = new THREE.Quaternion().setFromAxisAngle(THREE.Object3D.DEFAULT_UP, hill.rotation)
        const [width, height, depth] = hill.scale
        const lobes = [
          { offset: [0, 0] as [number, number], scale: [width, height, depth] as [number, number, number] },
          {
            offset: [-width * 0.47, depth * 0.08] as [number, number],
            scale: [width * 0.58, height * (0.5 + (hillIndex % 2) * 0.09), depth * 0.68] as [number, number, number],
          },
          {
            offset: [width * 0.42, -depth * 0.12] as [number, number],
            scale: [width * 0.54, height * (0.58 - (hillIndex % 2) * 0.06), depth * 0.62] as [number, number, number],
          },
        ]

        return lobes.map((lobe) => {
          const offset = new THREE.Vector3(lobe.offset[0], 0, lobe.offset[1]).applyQuaternion(quaternion)
          const lobeX = x + offset.x
          const lobeZ = z + offset.z
          const position = new THREE.Vector3(
            lobeX,
            terrainHeightAt(lobeX, lobeZ) - lobe.scale[1] * 0.42,
            lobeZ,
          )
          return new THREE.Matrix4().compose(position, quaternion, new THREE.Vector3(...lobe.scale))
        })
      }),
    [hills],
  )

  useLayoutEffect(() => {
    const mesh = meshRef.current
    if (!mesh) return
    matrices.forEach((matrix, index) => mesh.setMatrixAt(index, matrix))
    mesh.instanceMatrix.needsUpdate = true
    mesh.computeBoundingSphere()
  }, [matrices])

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, matrices.length]}>
      <icosahedronGeometry args={[1, 2]} />
      <meshStandardMaterial
        color={color}
        roughness={1}
        metalness={0.01}
        flatShading
        transparent
        opacity={opacity}
      />
    </instancedMesh>
  )
}

export function DistantHills() {
  const weatherMode = useCityStore((state) => state.weatherMode)
  const timeOfDay = useCityStore((state) => state.timeOfDay)
  const isNight = timeOfDay === 'night'

  const nearColor = isNight
    ? '#0a1515'
    : weatherMode === 'rain'
      ? '#1b2b29'
      : weatherMode === 'fog'
        ? '#718078'
        : '#5f7d63'
  const farColor = isNight ? '#081011' : weatherMode === 'rain' ? '#435550' : '#70836f'
  const nearOpacity = weatherMode === 'fog' ? 0.34 : weatherMode === 'rain' ? 0.82 : 0.96

  return (
    <group>
      <HillLayer hills={farHills} color={farColor} opacity={nearOpacity * 0.72} />
      <HillLayer hills={nearHills} color={nearColor} opacity={nearOpacity} />
    </group>
  )
}
