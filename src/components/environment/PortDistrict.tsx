import { useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useCityStore } from '../../store/useCityStore'

const containerData = Array.from({ length: 18 }, (_, index) => ({
  position: [30 + (index % 6) * 1.35, 0.48 + Math.floor(index / 12) * 0.82, 25 + Math.floor(index / 6) * 1.5] as [number, number, number],
  color: ['#315b6d', '#8a4f42', '#5b6c4d', '#65536f'][index % 4],
}))

const dockLights: Array<[number, number, number]> = [
  [40, 0.7, 23], [46, 0.7, 23], [52, 0.7, 23],
  [40, 0.7, 29], [46, 0.7, 29], [52, 0.7, 29],
  [40, 0.7, 35], [46, 0.7, 35], [52, 0.7, 35],
]

export function PortDistrict() {
  const timeOfDay = useCityStore((state) => state.timeOfDay)
  const weatherMode = useCityStore((state) => state.weatherMode)
  const activeEvent = useCityStore((state) => state.activeEvent)
  const containerRef = useRef<THREE.InstancedMesh>(null)
  const lightRef = useRef<THREE.InstancedMesh>(null)
  const isNight = timeOfDay === 'night'
  const blackout = activeEvent === 'powerOutage'

  const [containerMatrices, lightMatrices] = useMemo(() => {
    const quaternion = new THREE.Quaternion()
    return [
      containerData.map(({ position }) => new THREE.Matrix4().compose(
        new THREE.Vector3(...position), quaternion, new THREE.Vector3(1.15, 0.72, 0.72),
      )),
      dockLights.map((position) => new THREE.Matrix4().compose(
        new THREE.Vector3(...position), quaternion, new THREE.Vector3(0.09, 0.09, 0.09),
      )),
    ]
  }, [])

  useLayoutEffect(() => {
    const containers = containerRef.current
    const lights = lightRef.current
    if (containers) {
      containerMatrices.forEach((matrix, index) => {
        containers.setMatrixAt(index, matrix)
        containers.setColorAt(index, new THREE.Color(containerData[index].color))
      })
      containers.instanceMatrix.needsUpdate = true
      if (containers.instanceColor) containers.instanceColor.needsUpdate = true
      containers.computeBoundingSphere()
    }
    if (lights) {
      lightMatrices.forEach((matrix, index) => lights.setMatrixAt(index, matrix))
      lights.instanceMatrix.needsUpdate = true
      lights.computeBoundingSphere()
    }
  }, [containerMatrices, lightMatrices])

  const dockColor = isNight ? '#29363b' : weatherMode === 'rain' ? '#59635f' : '#8f9188'
  const lightsOn = isNight && !blackout

  return (
    <group>
      {[23, 29, 35].map((z) => (
        <mesh key={z} position={[46, 0.17, z]} receiveShadow>
          <boxGeometry args={[16, 0.34, 3.3]} />
          <meshStandardMaterial color={dockColor} roughness={0.76} metalness={0.3} />
        </mesh>
      ))}

      <mesh position={[30, 1.65, 31]}>
        <boxGeometry args={[8.5, 3.2, 5]} />
        <meshStandardMaterial color={isNight ? '#303b40' : '#9a9f98'} roughness={0.68} metalness={0.4} />
      </mesh>
      <mesh position={[30, 3.31, 31]} rotation={[0, 0, Math.PI / 4]}>
        <boxGeometry args={[6, 0.16, 5.2]} />
        <meshStandardMaterial color="#46545a" roughness={0.46} metalness={0.64} />
      </mesh>

      <instancedMesh ref={containerRef} args={[undefined, undefined, containerData.length]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial vertexColors roughness={0.62} metalness={0.34} />
      </instancedMesh>

      {[39, 51].map((x) => (
        <group key={x} position={[x, 0.35, 29]}>
          <mesh position={[0, 2.4, 0]}>
            <boxGeometry args={[0.28, 4.8, 0.34]} />
            <meshStandardMaterial color={isNight ? '#637079' : '#d5a958'} roughness={0.48} metalness={0.7} />
          </mesh>
          <mesh position={[1.4, 4.65, 0]}>
            <boxGeometry args={[3.1, 0.24, 0.3]} />
            <meshStandardMaterial color={isNight ? '#77858c' : '#e0bd72'} roughness={0.4} metalness={0.72} />
          </mesh>
          <mesh position={[2.7, 3.3, 0]}>
            <boxGeometry args={[0.08, 2.6, 0.08]} />
            <meshStandardMaterial color="#4b5b63" metalness={0.66} />
          </mesh>
        </group>
      ))}

      <instancedMesh ref={lightRef} args={[undefined, undefined, dockLights.length]}>
        <sphereGeometry args={[1, 7, 5]} />
        <meshStandardMaterial
          color={lightsOn ? '#ffd58e' : '#5b5549'}
          emissive="#f3ad4e"
          emissiveIntensity={lightsOn ? 2.2 : 0.08}
          toneMapped={!lightsOn}
        />
      </instancedMesh>

      {dockLights.map(([x, , z]) => (
        <mesh key={`${x}-${z}`} position={[x, 0.36, z]}>
          <cylinderGeometry args={[0.025, 0.035, 0.72, 5]} />
          <meshStandardMaterial color="#526068" metalness={0.65} roughness={0.42} />
        </mesh>
      ))}
    </group>
  )
}
