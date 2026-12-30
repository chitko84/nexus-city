import { useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useCityStore } from '../../store/useCityStore'

const columnPositions = [-15, -9, -3, 3, 9, 15].flatMap((x) => [[x, -3.25], [x, 3.25]] as Array<[number, number]>)
const lightPositions = [-16, -12, -8, -4, 0, 4, 8, 12, 16].flatMap((x) => [[x, -2.15], [x, 2.15]] as Array<[number, number]>)

export function UndergroundStation() {
  const activeEvent = useCityStore((state) => state.activeEvent)
  const stationRef = useRef<THREE.Group>(null)
  const columnsRef = useRef<THREE.InstancedMesh>(null)
  const lightsRef = useRef<THREE.InstancedMesh>(null)
  const blackout = activeEvent === 'powerOutage'

  const [columnMatrices, lightMatrices] = useMemo(() => {
    const quaternion = new THREE.Quaternion()
    return [
      columnPositions.map(([x, z]) => new THREE.Matrix4().compose(
        new THREE.Vector3(x, 1.65, z), quaternion, new THREE.Vector3(0.3, 3.3, 0.3),
      )),
      lightPositions.map(([x, z]) => new THREE.Matrix4().compose(
        new THREE.Vector3(x, 3.18, z), quaternion, new THREE.Vector3(2.5, 0.045, 0.16),
      )),
    ]
  }, [])

  useLayoutEffect(() => {
    const columns = columnsRef.current
    const lights = lightsRef.current
    if (columns) {
      columnMatrices.forEach((matrix, index) => columns.setMatrixAt(index, matrix))
      columns.instanceMatrix.needsUpdate = true
      columns.computeBoundingSphere()
    }
    if (lights) {
      lightMatrices.forEach((matrix, index) => lights.setMatrixAt(index, matrix))
      lights.instanceMatrix.needsUpdate = true
      lights.computeBoundingSphere()
    }
  }, [columnMatrices, lightMatrices])

  useFrame(({ camera }) => {
    if (!stationRef.current) return
    const dx = camera.position.x + 20
    const dz = camera.position.z - 19
    stationRef.current.visible = camera.position.y < 0.8 && dx * dx + dz * dz < 1100
  })

  return (
    <group ref={stationRef} position={[-20, -4, 19]} visible={false}>
      <mesh position={[0, -0.12, 0]}>
        <boxGeometry args={[52, 0.24, 8.6]} />
        <meshStandardMaterial color="#222a2e" roughness={0.92} fog={false} />
      </mesh>
      <mesh position={[0, 3.42, 0]}>
        <boxGeometry args={[52, 0.28, 8.6]} />
        <meshStandardMaterial color="#263239" roughness={0.76} metalness={0.24} fog={false} />
      </mesh>
      {[-4.15, 4.15].map((z) => (
        <mesh key={z} position={[0, 1.65, z]}>
          <boxGeometry args={[52, 3.3, 0.22]} />
          <meshStandardMaterial color="#2e3940" roughness={0.8} metalness={0.18} fog={false} />
        </mesh>
      ))}

      {[-2.45, 2.45].map((z) => (
        <group key={z} position={[0, 0, z]}>
          <mesh position={[0, 0.18, 0]}>
            <boxGeometry args={[38, 0.36, 1.7]} />
            <meshStandardMaterial color="#596269" roughness={0.78} metalness={0.16} fog={false} />
          </mesh>
          <mesh position={[0, 0.39, z > 0 ? -0.77 : 0.77]}>
            <boxGeometry args={[38, 0.035, 0.12]} />
            <meshStandardMaterial color="#f0c65d" emissive="#c68b27" emissiveIntensity={blackout ? 0.08 : 0.6} fog={false} />
          </mesh>
        </group>
      ))}

      {[-0.7, 0.7].map((z) => (
        <mesh key={z} position={[0, 0.09, z]}>
          <boxGeometry args={[52, 0.11, 0.1]} />
          <meshStandardMaterial color="#89949a" roughness={0.3} metalness={0.88} fog={false} />
        </mesh>
      ))}
      {Array.from({ length: 27 }, (_, index) => (
        <mesh key={index} position={[-25 + index * 2, 0.025, 0]}>
          <boxGeometry args={[0.14, 0.06, 2.1]} />
          <meshStandardMaterial color="#51483f" roughness={0.9} fog={false} />
        </mesh>
      ))}

      <instancedMesh ref={columnsRef} args={[undefined, undefined, columnPositions.length]}>
        <cylinderGeometry args={[1, 1, 1, 8]} />
        <meshStandardMaterial color="#596870" roughness={0.64} metalness={0.35} fog={false} />
      </instancedMesh>
      <instancedMesh ref={lightsRef} args={[undefined, undefined, lightPositions.length]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial
          color={blackout ? '#4e5a5e' : '#d9f7fa'}
          emissive="#7ce4ef"
          emissiveIntensity={blackout ? 0.04 : 1.7}
          toneMapped={blackout}
          fog={false}
        />
      </instancedMesh>

      {[-12, -2, 8].flatMap((x) => [-3.05, 3.05].map((z) => (
        <group key={`${x}-${z}`} position={[x, 0.48, z]}>
          <mesh>
            <boxGeometry args={[1.4, 0.12, 0.46]} />
            <meshStandardMaterial color="#52626a" roughness={0.58} metalness={0.56} fog={false} />
          </mesh>
          <mesh position={[0, 0.38, z > 0 ? 0.18 : -0.18]}>
            <boxGeometry args={[1.4, 0.65, 0.08]} />
            <meshStandardMaterial color="#41545d" roughness={0.62} metalness={0.48} fog={false} />
          </mesh>
        </group>
      )))}

      {[-25.7, 25.7].map((x) => (
        <mesh key={x} position={[x, 1.45, 0]}>
          <boxGeometry args={[0.3, 2.7, 5.7]} />
          <meshBasicMaterial color="#010406" fog={false} />
        </mesh>
      ))}

      {[-10, 0, 10].map((x) => (
        <group key={x} position={[x, 2.15, -4.28]}>
          <mesh>
            <boxGeometry args={[4.5, 0.72, 0.08]} />
            <meshStandardMaterial color="#102b35" emissive="#0e5161" emissiveIntensity={blackout ? 0.1 : 0.85} fog={false} />
          </mesh>
          <mesh position={[0, 0, -0.05]}>
            <boxGeometry args={[2.3, 0.09, 0.035]} />
            <meshBasicMaterial color="#82e4ef" toneMapped={false} fog={false} />
          </mesh>
        </group>
      ))}

      <group position={[-3, 0.35, -3.4]} rotation={[0, 0, -0.14]}>
        <mesh position={[0, 1.1, 0]}>
          <boxGeometry args={[5.8, 0.18, 1.1]} />
          <meshStandardMaterial color="#46545b" roughness={0.78} fog={false} />
        </mesh>
        {[-0.52, 0.52].map((z) => (
          <mesh key={z} position={[0, 1.48, z]}>
            <boxGeometry args={[5.8, 0.08, 0.08]} />
            <meshStandardMaterial color="#718087" metalness={0.72} fog={false} />
          </mesh>
        ))}
      </group>
    </group>
  )
}
