import { useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useCityStore } from '../../store/useCityStore'

interface SatelliteBuilding {
  x: number
  z: number
  width: number
  height: number
  depth: number
  color: number
  roof: number
}

const CITY_TWO_X = 138
const facadePalette = ['#ddd0b6', '#c4b59b', '#9fc2d0', '#c9816d', '#a9aaa6', '#6eaaa4', '#a8bd91', '#b87b59', '#e3dfd0', '#758ea5']
const roofPalette = ['#d8d1c1', '#65747a', '#9a735f', '#809aa3', '#4d5e67']

const buildings: SatelliteBuilding[] = [
  { x: 109, z: -28, width: 6, height: 7, depth: 5, color: 0, roof: 1 },
  { x: 119, z: -31, width: 5, height: 10, depth: 5, color: 2, roof: 0 },
  { x: 130, z: -29, width: 7, height: 6, depth: 6, color: 6, roof: 2 },
  { x: 143, z: -32, width: 6, height: 9, depth: 5, color: 3, roof: 1 },
  { x: 156, z: -28, width: 5, height: 12, depth: 5, color: 9, roof: 0 },
  { x: 168, z: -31, width: 7, height: 7, depth: 5, color: 1, roof: 3 },
  { x: 111, z: -15, width: 5, height: 9, depth: 5, color: 8, roof: 4 },
  { x: 123, z: -16, width: 7, height: 6, depth: 6, color: 7, roof: 2 },
  { x: 150, z: -15, width: 6, height: 11, depth: 5, color: 5, roof: 0 },
  { x: 165, z: -14, width: 7, height: 8, depth: 6, color: 0, roof: 3 },
  { x: 108, z: 2, width: 6, height: 8, depth: 5, color: 6, roof: 2 },
  { x: 121, z: 1, width: 5, height: 13, depth: 5, color: 2, roof: 1 },
  { x: 135, z: 2, width: 7, height: 10, depth: 6, color: 8, roof: 0 },
  { x: 151, z: 1, width: 5, height: 15, depth: 5, color: 9, roof: 4 },
  { x: 165, z: 3, width: 7, height: 9, depth: 5, color: 3, roof: 2 },
  { x: 112, z: 17, width: 7, height: 6, depth: 5, color: 1, roof: 3 },
  { x: 126, z: 16, width: 5, height: 10, depth: 5, color: 5, roof: 0 },
  { x: 155, z: 17, width: 6, height: 8, depth: 5, color: 0, roof: 1 },
  { x: 168, z: 16, width: 5, height: 11, depth: 5, color: 2, roof: 4 },
  { x: 108, z: 32, width: 5, height: 7, depth: 5, color: 4, roof: 0 },
  { x: 119, z: 34, width: 6, height: 9, depth: 5, color: 6, roof: 2 },
  { x: 132, z: 32, width: 5, height: 12, depth: 5, color: 9, roof: 3 },
  { x: 146, z: 34, width: 7, height: 7, depth: 6, color: 8, roof: 0 },
  { x: 160, z: 32, width: 5, height: 10, depth: 5, color: 3, roof: 2 },
  { x: 171, z: 34, width: 6, height: 6, depth: 5, color: 1, roof: 1 },
  { x: 113, z: 47, width: 7, height: 5, depth: 6, color: 0, roof: 2 },
  { x: 126, z: 48, width: 5, height: 8, depth: 5, color: 7, roof: 4 },
  { x: 140, z: 47, width: 6, height: 11, depth: 5, color: 2, roof: 0 },
  { x: 154, z: 48, width: 7, height: 7, depth: 6, color: 6, roof: 3 },
  { x: 168, z: 47, width: 5, height: 9, depth: 5, color: 8, roof: 1 },
  { x: 178, z: 5, width: 4, height: 8, depth: 5, color: 5, roof: 0 },
  { x: 179, z: 23, width: 5, height: 6, depth: 5, color: 3, roof: 2 },
  { x: 98, z: 24, width: 5, height: 7, depth: 5, color: 1, roof: 3 },
  { x: 98, z: -7, width: 5, height: 9, depth: 5, color: 2, roof: 0 },
]

export const SATELLITE_BUILDING_COUNT = buildings.length

const roadSpecs: Array<[number, number, number, number]> = [
  [138, -22, 78, 3.8], [138, 10, 88, 4.8], [138, 40, 78, 3.8],
  [104, 10, 4, 84], [128, 10, 4, 84], [151, 10, 4, 84], [174, 10, 4, 84],
]

const highwayVehicles = Array.from({ length: 10 }, (_, index) => ({
  start: 48 + index * 12,
  lane: index % 2 === 0 ? 4.35 : 5.65,
  direction: (index % 2 === 0 ? 1 : -1) as 1 | -1,
  speed: 3.1 + (index % 4) * 0.45,
  color: ['#4f8fc2', '#e0b64c', '#d8d6ca', '#58a092', '#b66f5f'][index % 5],
}))

function SatelliteTrain({ lightsOn }: { lightsOn: boolean }) {
  return (
    <group>
      {[-4.8, -1.6, 1.6, 4.8].map((offset, index) => (
        <group key={offset} position={[offset, 0, 0]}>
          <mesh position={[0, 0.72, 0]}><boxGeometry args={[2.9, 1.25, 1.35]} /><meshStandardMaterial color={index === 0 ? '#e0b955' : '#d9dfdc'} roughness={0.38} metalness={0.42} /></mesh>
          <mesh position={[0, 0.84, -0.69]}><boxGeometry args={[2.1, 0.42, 0.05]} /><meshStandardMaterial color="#183641" emissive="#245363" emissiveIntensity={lightsOn ? 0.8 : 0.12} /></mesh>
        </group>
      ))}
      <mesh position={[-6.28, 0.68, 0]}><sphereGeometry args={[0.11, 7, 5]} /><meshStandardMaterial color="#fff1b1" emissive="#ffe17e" emissiveIntensity={lightsOn ? 2.5 : 0.1} toneMapped={!lightsOn} /></mesh>
    </group>
  )
}

export function SatelliteCity() {
  const timeOfDay = useCityStore((state) => state.timeOfDay)
  const weatherMode = useCityStore((state) => state.weatherMode)
  const activeEvent = useCityStore((state) => state.activeEvent)
  const isSimulationRunning = useCityStore((state) => state.isSimulationRunning)
  const simulationSpeed = useCityStore((state) => state.simulationSpeed)
  const bodyRef = useRef<THREE.InstancedMesh>(null)
  const roofRef = useRef<THREE.InstancedMesh>(null)
  const windowRef = useRef<THREE.InstancedMesh>(null)
  const sleeperRef = useRef<THREE.InstancedMesh>(null)
  const vehicleBodyRef = useRef<THREE.InstancedMesh>(null)
  const vehicleWindowRef = useRef<THREE.InstancedMesh>(null)
  const trainRef = useRef<THREE.Group>(null)
  const ferryRef = useRef<THREE.Group>(null)
  const trainProgress = useRef(0.15)
  const ferryProgress = useRef(0.7)
  const vehiclePositions = useRef(highwayVehicles.map((vehicle) => vehicle.start))
  const dummy = useRef(new THREE.Object3D())
  const isNight = timeOfDay === 'night'
  const blackout = activeEvent === 'powerOutage'
  const lightsOn = isNight || weatherMode === 'rain'

  const buildingMatrices = useMemo(() => {
    const q = new THREE.Quaternion()
    return buildings.map((building) => ({
      body: new THREE.Matrix4().compose(new THREE.Vector3(building.x, building.height / 2 + 0.18, building.z), q, new THREE.Vector3(building.width, building.height, building.depth)),
      roof: new THREE.Matrix4().compose(new THREE.Vector3(building.x, building.height + 0.36, building.z), q, new THREE.Vector3(building.width * 0.68, 0.55, building.depth * 0.68)),
      window: new THREE.Matrix4().compose(new THREE.Vector3(building.x, building.height * 0.58, building.z + building.depth / 2 + 0.04), q, new THREE.Vector3(building.width * 0.66, Math.max(0.45, building.height * 0.31), 0.06)),
    }))
  }, [])

  const sleeperMatrices = useMemo(() => Array.from({ length: 70 }, (_, index) => new THREE.Matrix4().compose(
    new THREE.Vector3(43 + index * 1.95, 1.96, 19), new THREE.Quaternion(), new THREE.Vector3(1.25, 0.1, 2.4),
  )), [])

  useLayoutEffect(() => {
    const targets = [bodyRef.current, roofRef.current, windowRef.current]
    targets.forEach((mesh, targetIndex) => {
      if (!mesh) return
      buildingMatrices.forEach((matrices, index) => {
        mesh.setMatrixAt(index, targetIndex === 0 ? matrices.body : targetIndex === 1 ? matrices.roof : matrices.window)
        const building = buildings[index]
        const base = targetIndex === 0 ? facadePalette[building.color] : targetIndex === 1 ? roofPalette[building.roof] : (index % 3 === 0 ? '#f7d39a' : '#b5e2e8')
        const dayColor = new THREE.Color(base)
        mesh.setColorAt(index, isNight ? dayColor.multiplyScalar(targetIndex === 2 ? 0.72 : 0.46).lerp(new THREE.Color('#30414b'), 0.24) : weatherMode === 'rain' ? dayColor.multiplyScalar(0.74) : dayColor)
      })
      mesh.instanceMatrix.needsUpdate = true
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
      mesh.computeBoundingSphere()
    })
    const sleepers = sleeperRef.current
    if (sleepers) {
      sleeperMatrices.forEach((matrix, index) => sleepers.setMatrixAt(index, matrix))
      sleepers.instanceMatrix.needsUpdate = true
      sleepers.computeBoundingSphere()
    }
    const vehicles = vehicleBodyRef.current
    if (vehicles) {
      highwayVehicles.forEach((vehicle, index) => vehicles.setColorAt(index, new THREE.Color(vehicle.color)))
      if (vehicles.instanceColor) vehicles.instanceColor.needsUpdate = true
    }
  }, [buildingMatrices, isNight, sleeperMatrices, weatherMode])

  useFrame((_, delta) => {
    const cappedSpeed = Math.min(simulationSpeed, 4)
    if (isSimulationRunning) {
      trainProgress.current = (trainProgress.current + delta * 0.018 * cappedSpeed) % 1
      ferryProgress.current = (ferryProgress.current + delta * 0.011 * Math.min(simulationSpeed, 3)) % 1
    }
    if (trainRef.current) trainRef.current.position.x = 35 + trainProgress.current * 139
    if (ferryRef.current) {
      ferryRef.current.position.x = 61 + ferryProgress.current * 61
      ferryRef.current.position.z = -22 + Math.sin(ferryProgress.current * Math.PI) * 8
    }

    const bodies = vehicleBodyRef.current
    const windows = vehicleWindowRef.current
    if (!bodies || !windows) return
    highwayVehicles.forEach((vehicle, index) => {
      if (isSimulationRunning) {
        vehiclePositions.current[index] += vehicle.direction * vehicle.speed * delta * cappedSpeed
        if (vehiclePositions.current[index] > 176) vehiclePositions.current[index] = 46
        if (vehiclePositions.current[index] < 46) vehiclePositions.current[index] = 176
      }
      const x = vehiclePositions.current[index]
      const isBus = index % 5 === 2
      dummy.current.position.set(x, 3.28, vehicle.lane)
      dummy.current.rotation.set(0, vehicle.direction > 0 ? Math.PI / 2 : -Math.PI / 2, 0)
      dummy.current.scale.set(isBus ? 0.48 : 0.38, isBus ? 0.42 : 0.26, isBus ? 1.25 : 0.72)
      dummy.current.updateMatrix()
      bodies.setMatrixAt(index, dummy.current.matrix)
      dummy.current.position.y = 3.5
      dummy.current.scale.set(isBus ? 0.39 : 0.3, 0.17, isBus ? 0.82 : 0.42)
      dummy.current.updateMatrix()
      windows.setMatrixAt(index, dummy.current.matrix)
    })
    bodies.instanceMatrix.needsUpdate = true
    windows.instanceMatrix.needsUpdate = true
  })

  const road = isNight ? '#182329' : weatherMode === 'rain' ? '#344249' : '#4b565b'
  const cityBase = isNight ? '#26322f' : weatherMode === 'rain' ? '#69766e' : '#9eaa9a'

  return (
    <group>
      {/* City 2 island/plateau and a different broad-boulevard road plan. */}
      <mesh position={[CITY_TWO_X, -0.02, 9]} receiveShadow><boxGeometry args={[88, 0.3, 96]} /><meshStandardMaterial color={cityBase} roughness={0.94} metalness={0.03} /></mesh>
      {roadSpecs.map(([x, z, width, depth], index) => (
        <group key={index} position={[x, 0.19, z]}>
          <mesh receiveShadow><boxGeometry args={[width, 0.12, depth]} /><meshStandardMaterial color={road} roughness={weatherMode === 'rain' ? 0.5 : 0.82} metalness={0.16} /></mesh>
          <mesh position={[0, 0.07, 0]}><boxGeometry args={width > depth ? [width * 0.92, 0.012, 0.06] : [0.06, 0.012, depth * 0.92]} /><meshBasicMaterial color={isNight ? '#859397' : '#f1e4c2'} transparent opacity={0.74} /></mesh>
        </group>
      ))}

      {/* Highway from NEXUS Central across a cable-stayed bay bridge. */}
      <group position={[110, 3, 5]}>
        <mesh receiveShadow><boxGeometry args={[132, 0.48, 4.8]} /><meshStandardMaterial color={road} roughness={0.72} metalness={0.22} /></mesh>
        {[-2.32, 2.32].map((z) => <mesh key={z} position={[0, 0.52, z]}><boxGeometry args={[132, 0.68, 0.12]} /><meshStandardMaterial color="#66777d" metalness={0.64} roughness={0.42} /></mesh>)}
        {[-0.65, 0.65].map((z) => <mesh key={z} position={[0, 0.26, z]}><boxGeometry args={[128, 0.025, 0.07]} /><meshBasicMaterial color="#efe0b8" /></mesh>)}
      </group>
      {[72, 101].map((x) => (
        <group key={x} position={[x, 3.2, 5]}>
          {[-1.75, 1.75].map((z) => <mesh key={z} position={[0, 5.1, z]}><boxGeometry args={[0.72, 10.2, 0.72]} /><meshStandardMaterial color={isNight ? '#53666e' : '#d2cec0'} roughness={0.54} metalness={0.38} /></mesh>)}
          <mesh position={[0, 9.2, 0]}><boxGeometry args={[0.7, 0.55, 4.3]} /><meshStandardMaterial color="#789098" metalness={0.58} /></mesh>
          {[-18, -12, -6, 6, 12, 18].map((offset) => <mesh key={offset} position={[offset / 2, 5.7 - Math.abs(offset) * 0.13, 0]} rotation={[0, 0, offset > 0 ? -0.48 : 0.48]}><cylinderGeometry args={[0.025, 0.025, Math.abs(offset) + 4, 5]} /><meshStandardMaterial color="#9aa9ab" metalness={0.7} /></mesh>)}
        </group>
      ))}
      {[54, 64, 82, 92, 112].map((x) => <mesh key={x} position={[x, 1.35, 5]}><cylinderGeometry args={[0.38, 0.5, 2.7, 8]} /><meshStandardMaterial color="#8b8d87" roughness={0.72} /></mesh>)}

      {/* Extended intercity railway and compact City 2 station. */}
      <mesh position={[108, 1.82, 19]}><boxGeometry args={[138, 0.18, 3.2]} /><meshStandardMaterial color="#394145" roughness={0.9} /></mesh>
      <instancedMesh ref={sleeperRef} args={[undefined, undefined, sleeperMatrices.length]}><boxGeometry args={[1, 1, 1]} /><meshStandardMaterial color="#5b4d40" roughness={0.88} /></instancedMesh>
      {[-0.72, 0.72].map((offset) => <mesh key={offset} position={[108, 2.05, 19 + offset]}><boxGeometry args={[138, 0.11, 0.1]} /><meshStandardMaterial color="#8a969a" metalness={0.84} roughness={0.3} /></mesh>)}
      <group position={[150, 2.12, 23]}>
        <mesh><boxGeometry args={[18, 0.18, 5.4]} /><meshStandardMaterial color={isNight ? '#404b4e' : '#c9c3b4'} roughness={0.78} /></mesh>
        <mesh position={[0, 3.1, 0]}><boxGeometry args={[19, 0.2, 6.2]} /><meshStandardMaterial color={isNight ? '#4d6770' : '#82aeb4'} transparent opacity={0.86} metalness={0.42} /></mesh>
        {[-8, -4, 0, 4, 8].map((x) => <mesh key={x} position={[x, 1.55, 0]}><boxGeometry args={[0.12, 3.1, 0.12]} /><meshStandardMaterial color="#69777b" metalness={0.62} /></mesh>)}
      </group>
      <group ref={trainRef} position={[58, 2.08, 19]}><SatelliteTrain lightsOn={lightsOn} /></group>

      <instancedMesh ref={bodyRef} args={[undefined, undefined, buildings.length]} receiveShadow><boxGeometry args={[1, 1, 1]} /><meshStandardMaterial vertexColors roughness={0.54} metalness={0.3} /></instancedMesh>
      <instancedMesh ref={roofRef} args={[undefined, undefined, buildings.length]}><boxGeometry args={[1, 1, 1]} /><meshStandardMaterial vertexColors roughness={0.44} metalness={0.45} /></instancedMesh>
      <instancedMesh ref={windowRef} args={[undefined, undefined, buildings.length]}><boxGeometry args={[1, 1, 1]} /><meshStandardMaterial vertexColors emissive={blackout ? '#000000' : '#7fc8d2'} emissiveIntensity={blackout ? 0 : isNight ? 1.2 : 0.1} toneMapped={!isNight} roughness={0.25} /></instancedMesh>

      {/* Distinct landmarks: civic crescent, technology campus, stadium, and observation tower. */}
      <group position={[139, 0.3, -11]}>
        <mesh><cylinderGeometry args={[7, 7, 0.32, 20, 1, false, 0.35, 4.9]} /><meshStandardMaterial color={isNight ? '#485b61' : '#e2d9c5'} roughness={0.62} /></mesh>
        <mesh position={[0, 2.3, 0]}><cylinderGeometry args={[3.2, 4.2, 4.5, 12]} /><meshStandardMaterial color={isNight ? '#405b67' : '#7da8b4'} metalness={0.34} roughness={0.42} /></mesh>
      </group>
      <group position={[114, 0.3, 27]}>
        {[-5, 0, 5].map((x, index) => <mesh key={x} position={[x, 2 + index * 0.35, 0]}><boxGeometry args={[4.2, 4 + index * 0.7, 9]} /><meshStandardMaterial color={['#d6cfbd', '#8fb5b5', '#b2bf9a'][index]} roughness={0.5} metalness={0.22} /></mesh>)}
      </group>
      <group position={[164, 0.35, 27]}>
        <mesh><cylinderGeometry args={[8, 8, 1.3, 20]} /><meshStandardMaterial color={isNight ? '#596267' : '#d0a36d'} roughness={0.72} /></mesh>
        <mesh position={[0, 1.1, 0]}><torusGeometry args={[6.2, 0.32, 6, 24]} /><meshStandardMaterial color="#e1d8c4" roughness={0.55} /></mesh>
      </group>
      <group position={[137, 0.3, 43]}>
        <mesh position={[0, 9, 0]}><cylinderGeometry args={[0.9, 1.6, 18, 10]} /><meshStandardMaterial color={isNight ? '#526970' : '#b9c5c0'} metalness={0.38} roughness={0.48} /></mesh>
        <mesh position={[0, 17.3, 0]}><cylinderGeometry args={[3.2, 2.6, 1.4, 12]} /><meshStandardMaterial color="#6ca3ad" emissive="#2f8292" emissiveIntensity={isNight ? 0.7 : 0.08} /></mesh>
      </group>

      {/* Large central park and waterfront marina. */}
      <group position={[139, 0.24, 28]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} scale={[10, 6.5, 1]}><circleGeometry args={[1, 24]} /><meshStandardMaterial color={isNight ? '#173424' : '#68a878'} roughness={1} /></mesh>
        <mesh position={[0, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[9, 0.55, 1]}><planeGeometry args={[1, 1]} /><meshStandardMaterial color="#ded2b6" roughness={0.9} /></mesh>
      </group>
      <mesh position={[99, 0.35, -20]}><boxGeometry args={[13, 0.35, 3]} /><meshStandardMaterial color={isNight ? '#4a4740' : '#b69a74'} roughness={0.74} /></mesh>
      <group ref={ferryRef} position={[92, 0.25, -25]} rotation={[0, Math.PI / 2, 0]}>
        <mesh><boxGeometry args={[1.8, 0.55, 5]} /><meshStandardMaterial color="#e4e2d8" roughness={0.5} metalness={0.3} /></mesh>
        <mesh position={[0, 0.65, 0]}><boxGeometry args={[1.3, 0.75, 2.4]} /><meshStandardMaterial color="#6e9eaa" roughness={0.34} metalness={0.4} /></mesh>
      </group>

      <instancedMesh ref={vehicleBodyRef} args={[undefined, undefined, highwayVehicles.length]}><boxGeometry args={[1, 1, 1]} /><meshStandardMaterial vertexColors roughness={0.42} metalness={0.36} /></instancedMesh>
      <instancedMesh ref={vehicleWindowRef} args={[undefined, undefined, highwayVehicles.length]}><boxGeometry args={[1, 1, 1]} /><meshStandardMaterial color="#17323e" emissive="#214c5b" emissiveIntensity={lightsOn ? 0.55 : 0.08} /></instancedMesh>
    </group>
  )
}

