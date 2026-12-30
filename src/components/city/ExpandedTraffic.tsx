import { useLayoutEffect, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useCityStore } from '../../store/useCityStore'

type ExpandedVehicleType = 'car' | 'taxi' | 'bus' | 'delivery'

interface ExpandedVehicle {
  type: ExpandedVehicleType
  axis: 'x' | 'z'
  lane: number
  min: number
  max: number
  start: number
  speed: number
  direction: 1 | -1
  height: number
}

const expandedVehicles: ExpandedVehicle[] = [
  { type: 'car', axis: 'z', lane: -25.35, min: -33, max: 18, start: -18, speed: 3.8, direction: 1, height: 0.16 },
  { type: 'taxi', axis: 'z', lane: -24.65, min: -33, max: 18, start: 7, speed: 3.2, direction: -1, height: 0.16 },
  { type: 'delivery', axis: 'x', lane: -20.35, min: -39, max: 34, start: -17, speed: 3.1, direction: 1, height: 0.16 },
  { type: 'car', axis: 'x', lane: -19.65, min: -39, max: 34, start: 16, speed: 4.4, direction: -1, height: 0.16 },
  { type: 'bus', axis: 'z', lane: 31.65, min: -30, max: 36, start: -9, speed: 2.4, direction: 1, height: 0.21 },
  { type: 'car', axis: 'z', lane: 32.35, min: -30, max: 36, start: 19, speed: 4.1, direction: -1, height: 0.16 },
  { type: 'taxi', axis: 'x', lane: 17.65, min: -36, max: 39, start: -28, speed: 3.7, direction: 1, height: 0.16 },
  { type: 'delivery', axis: 'x', lane: 18.35, min: -36, max: 39, start: 12, speed: 3, direction: -1, height: 0.16 },
  { type: 'car', axis: 'x', lane: 3.65, min: 16, max: 72, start: 27, speed: 4.2, direction: 1, height: 2.46 },
  { type: 'bus', axis: 'x', lane: 4.35, min: 16, max: 72, start: 55, speed: 2.6, direction: -1, height: 2.5 },
  { type: 'taxi', axis: 'z', lane: 20.35, min: -32, max: 36, start: -24, speed: 3.5, direction: 1, height: 0.16 },
  { type: 'car', axis: 'z', lane: 19.65, min: -32, max: 36, start: 28, speed: 4.5, direction: -1, height: 0.16 },
  { type: 'car', axis: 'x', lane: 46.55, min: -61, max: 49, start: -42, speed: 4.2, direction: 1, height: 0.18 },
  { type: 'taxi', axis: 'x', lane: 47.45, min: -61, max: 49, start: 24, speed: 3.8, direction: -1, height: 0.18 },
  { type: 'bus', axis: 'x', lane: 46.55, min: -61, max: 49, start: -3, speed: 2.5, direction: 1, height: 0.18 },
  { type: 'delivery', axis: 'x', lane: -47.45, min: -47, max: 48, start: -31, speed: 3.2, direction: 1, height: 0.18 },
  { type: 'car', axis: 'x', lane: -48.55, min: -47, max: 48, start: 17, speed: 4.4, direction: -1, height: 0.18 },
  { type: 'taxi', axis: 'x', lane: -47.45, min: -47, max: 48, start: 36, speed: 3.6, direction: -1, height: 0.18 },
  { type: 'delivery', axis: 'z', lane: -52.45, min: -38, max: 42, start: -28, speed: 3.1, direction: 1, height: 0.18 },
  { type: 'car', axis: 'z', lane: -51.55, min: -38, max: 42, start: 16, speed: 4, direction: -1, height: 0.18 },
  { type: 'bus', axis: 'z', lane: -52.45, min: -38, max: 42, start: 31, speed: 2.35, direction: -1, height: 0.18 },
  { type: 'car', axis: 'z', lane: 44.55, min: -38, max: 43, start: -19, speed: 4.3, direction: 1, height: 0.18 },
  { type: 'taxi', axis: 'z', lane: 45.45, min: -38, max: 43, start: 12, speed: 3.7, direction: -1, height: 0.18 },
  { type: 'delivery', axis: 'z', lane: 44.55, min: -38, max: 43, start: 34, speed: 3, direction: -1, height: 0.18 },
]

export const ADDITIONAL_VEHICLE_COUNT = expandedVehicles.length

const vehicleColors: Record<ExpandedVehicleType, string> = {
  car: '#4380c8',
  taxi: '#e8b947',
  bus: '#198c82',
  delivery: '#9b6650',
}

function dimensions(type: ExpandedVehicleType) {
  if (type === 'bus') return [0.46, 0.42, 1.28] as const
  if (type === 'delivery') return [0.44, 0.4, 0.82] as const
  return [0.36, 0.24, 0.68] as const
}

export function ExpandedTraffic() {
  const isSimulationRunning = useCityStore((state) => state.isSimulationRunning)
  const simulationSpeed = useCityStore((state) => state.simulationSpeed)
  const timeOfDay = useCityStore((state) => state.timeOfDay)
  const weatherMode = useCityStore((state) => state.weatherMode)
  const bodyRef = useRef<THREE.InstancedMesh>(null)
  const windowRef = useRef<THREE.InstancedMesh>(null)
  const headlightRef = useRef<THREE.InstancedMesh>(null)
  const positions = useRef(expandedVehicles.map((vehicle) => vehicle.start))
  const dummy = useRef(new THREE.Object3D())
  const lightsOn = timeOfDay === 'night' || weatherMode === 'rain'

  useLayoutEffect(() => {
    const body = bodyRef.current
    if (!body) return
    expandedVehicles.forEach((vehicle, index) => body.setColorAt(index, new THREE.Color(vehicleColors[vehicle.type])))
    if (body.instanceColor) body.instanceColor.needsUpdate = true
  }, [])

  useFrame((_, delta) => {
    const body = bodyRef.current
    const windows = windowRef.current
    const headlights = headlightRef.current
    if (!body || !windows || !headlights) return

    const visualSpeed = Math.min(simulationSpeed, 5)
    expandedVehicles.forEach((vehicle, index) => {
      if (isSimulationRunning) {
        positions.current[index] += vehicle.direction * vehicle.speed * delta * visualSpeed
        if (positions.current[index] > vehicle.max) positions.current[index] = vehicle.min
        if (positions.current[index] < vehicle.min) positions.current[index] = vehicle.max
      }

      const [width, height, length] = dimensions(vehicle.type)
      const movingPosition = positions.current[index]
      const x = vehicle.axis === 'x' ? movingPosition : vehicle.lane
      const z = vehicle.axis === 'z' ? movingPosition : vehicle.lane
      const rotation = vehicle.axis === 'x'
        ? vehicle.direction === 1 ? Math.PI / 2 : -Math.PI / 2
        : vehicle.direction === 1 ? 0 : Math.PI

      dummy.current.position.set(x, vehicle.height + height / 2, z)
      dummy.current.rotation.set(0, rotation, 0)
      dummy.current.scale.set(width, height, length)
      dummy.current.updateMatrix()
      body.setMatrixAt(index, dummy.current.matrix)

      dummy.current.position.set(x, vehicle.height + height * 0.82, z)
      dummy.current.scale.set(width * 0.78, height * 0.44, length * 0.52)
      dummy.current.updateMatrix()
      windows.setMatrixAt(index, dummy.current.matrix)

      const forwardX = vehicle.axis === 'x' ? vehicle.direction * (length / 2 + 0.1) : 0
      const forwardZ = vehicle.axis === 'z' ? vehicle.direction * (length / 2 + 0.1) : 0
      dummy.current.position.set(x + forwardX, vehicle.height + height * 0.6, z + forwardZ)
      dummy.current.scale.set(width * 0.58, 0.035, 0.06)
      dummy.current.updateMatrix()
      headlights.setMatrixAt(index, dummy.current.matrix)
    })

    body.instanceMatrix.needsUpdate = true
    windows.instanceMatrix.needsUpdate = true
    headlights.instanceMatrix.needsUpdate = true
  })

  return (
    <group>
      <instancedMesh ref={bodyRef} args={[undefined, undefined, expandedVehicles.length]} castShadow>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial vertexColors roughness={0.42} metalness={0.38} />
      </instancedMesh>
      <instancedMesh ref={windowRef} args={[undefined, undefined, expandedVehicles.length]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#07131d" emissive="#0b2634" emissiveIntensity={lightsOn ? 0.7 : 0.12} roughness={0.2} metalness={0.58} />
      </instancedMesh>
      <instancedMesh ref={headlightRef} args={[undefined, undefined, expandedVehicles.length]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#fff0b0" emissive="#ffe28a" emissiveIntensity={lightsOn ? 3 : 0.12} toneMapped={!lightsOn} />
      </instancedMesh>
    </group>
  )
}
