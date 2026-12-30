import { useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useCityStore } from '../../store/useCityStore'

interface CloudDefinition {
  position: [number, number, number]
  scale: number
  rotation: number
}

const cloudDefinitions: CloudDefinition[] = [
  { position: [-38, 34, -22], scale: 1.25, rotation: 0.2 },
  { position: [-8, 42, -46], scale: 1.7, rotation: -0.45 },
  { position: [31, 37, -32], scale: 1.1, rotation: 0.62 },
  { position: [46, 45, 8], scale: 1.55, rotation: -0.18 },
  { position: [18, 33, 42], scale: 1.3, rotation: 0.36 },
  { position: [-29, 40, 36], scale: 1.8, rotation: -0.56 },
  { position: [-49, 46, 7], scale: 1.05, rotation: 0.15 },
]

const lobeOffsets: Array<{ position: [number, number, number]; scale: [number, number, number] }> = [
  { position: [-1.7, 0, 0], scale: [2.2, 0.85, 1.3] },
  { position: [0, 0.35, 0], scale: [2.7, 1.15, 1.65] },
  { position: [1.9, 0.05, 0.25], scale: [2.15, 0.82, 1.25] },
  { position: [0.45, -0.15, -1.05], scale: [2.25, 0.72, 1.15] },
  { position: [-0.85, 0.58, 0.45], scale: [1.65, 0.78, 1.05] },
  { position: [1.05, -0.28, -0.72], scale: [1.48, 0.58, 0.92] },
]

export function CloudSystem() {
  const weatherMode = useCityStore((state) => state.weatherMode)
  const timeOfDay = useCityStore((state) => state.timeOfDay)
  const isSimulationRunning = useCityStore((state) => state.isSimulationRunning)
  const simulationSpeed = useCityStore((state) => state.simulationSpeed)
  const cloudGroupRef = useRef<THREE.Group>(null)
  const cloudMeshRef = useRef<THREE.InstancedMesh>(null)
  const isNight = timeOfDay === 'night'

  const matrices = useMemo(() => {
    const result: THREE.Matrix4[] = []

    for (const [cloudIndex, cloud] of cloudDefinitions.entries()) {
      const cloudRotation = new THREE.Quaternion().setFromAxisAngle(
        THREE.Object3D.DEFAULT_UP,
        cloud.rotation,
      )

      for (const [lobeIndex, lobe] of lobeOffsets.entries()) {
        const localPosition = new THREE.Vector3(
          lobe.position[0],
          lobe.position[1] + Math.sin(cloudIndex * 2.1 + lobeIndex) * 0.18,
          lobe.position[2],
        )
          .multiplyScalar(cloud.scale)
          .applyQuaternion(cloudRotation)
        const worldPosition = localPosition.add(new THREE.Vector3(...cloud.position))
        const irregularScale = 0.88 + ((cloudIndex * 3 + lobeIndex * 5) % 7) * 0.035
        const lobeScale = new THREE.Vector3(...lobe.scale).multiplyScalar(cloud.scale * irregularScale)
        result.push(new THREE.Matrix4().compose(worldPosition, cloudRotation, lobeScale))
      }
    }

    return result
  }, [])

  useLayoutEffect(() => {
    const mesh = cloudMeshRef.current
    if (!mesh) return
    matrices.forEach((matrix, index) => mesh.setMatrixAt(index, matrix))
    mesh.instanceMatrix.needsUpdate = true
    mesh.computeBoundingSphere()
  }, [matrices])

  useFrame((_, delta) => {
    if (!isSimulationRunning || !cloudGroupRef.current) return
    const mildSpeedScale = 0.0012 + Math.min(simulationSpeed, 5) * 0.00018
    cloudGroupRef.current.rotation.y += delta * mildSpeedScale
  })

  const cloudColor = isNight
    ? '#182230'
    : weatherMode === 'rain'
      ? '#4b5864'
      : weatherMode === 'fog'
        ? '#7d878b'
        : '#d0dce2'
  const cloudOpacity = weatherMode === 'fog' ? 0.045 : isNight ? 0.09 : weatherMode === 'rain' ? 0.24 : 0.4

  return (
    <group ref={cloudGroupRef}>
      <instancedMesh ref={cloudMeshRef} args={[undefined, undefined, matrices.length]}>
        <icosahedronGeometry args={[1, 1]} />
        <meshStandardMaterial
          color={cloudColor}
          roughness={1}
          metalness={0}
          transparent
          opacity={cloudOpacity}
          depthWrite={false}
          fog={false}
          flatShading
        />
      </instancedMesh>
    </group>
  )
}
