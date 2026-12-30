import { useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useCityStore } from '../../store/useCityStore'

const CITY_TWO_X = 138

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

const cableAxis = new THREE.Vector3(0, 1, 0)

/** Stay cables running from the top of a bridge tower down to both edges of the deck. */
function Cables() {
  const cables = useMemo(() => [-1, 1].flatMap((side) => [-13, -10, -7, -4, 4, 7, 10, 13].map((reach) => {
    const top = new THREE.Vector3(0, 9.4 - (13 - Math.abs(reach)) * 0.22, side * 1.75)
    const line = new THREE.Vector3(reach, 0.3, side * 2.3).sub(top)
    return {
      length: line.length(),
      position: top.clone().addScaledVector(line, 0.5),
      quaternion: new THREE.Quaternion().setFromUnitVectors(cableAxis, line.clone().normalize()),
    }
  })), [])
  return cables.map((cable) => (
    <mesh key={cable.position.toArray().join()} position={cable.position} quaternion={cable.quaternion}>
      <cylinderGeometry args={[0.045, 0.045, cable.length, 5]} />
      <meshStandardMaterial color="#d5d8d8" metalness={0.3} roughness={0.5} />
    </mesh>
  ))
}

export function SatelliteCity() {
  const timeOfDay = useCityStore((state) => state.timeOfDay)
  const weatherMode = useCityStore((state) => state.weatherMode)
  const isSimulationRunning = useCityStore((state) => state.isSimulationRunning)
  const simulationSpeed = useCityStore((state) => state.simulationSpeed)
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
  const lightsOn = isNight || weatherMode === 'rain'

  const sleeperMatrices = useMemo(() => Array.from({ length: 68 }, (_, index) => new THREE.Matrix4().compose(
    new THREE.Vector3(44 + index * 1.95, 1.96, 19), new THREE.Quaternion(), new THREE.Vector3(1.25, 0.1, 2.4),
  )), [])

  useLayoutEffect(() => {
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
  }, [sleeperMatrices])

  useFrame((_, delta) => {
    const cappedSpeed = Math.min(simulationSpeed, 4)
    if (isSimulationRunning) {
      trainProgress.current = (trainProgress.current + delta * 0.018 * cappedSpeed) % 1
      ferryProgress.current = (ferryProgress.current + delta * 0.011 * Math.min(simulationSpeed, 3)) % 1
    }
    if (trainRef.current) trainRef.current.position.x = 41 + trainProgress.current * 133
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

  const road = weatherMode === 'rain' ? '#344249' : '#4b565b'
  const cityBase = weatherMode === 'rain' ? '#69766e' : '#9eaa9a'

  return (
    <group>
      {/* City 2 island/plateau and a different broad-boulevard road plan. */}
      <mesh position={[CITY_TWO_X, -0.02, 9]} receiveShadow><boxGeometry args={[88, 0.3, 96]} /><meshStandardMaterial color={cityBase} roughness={0.94} metalness={0.03} /></mesh>
      {/* Highway from NEXUS Central across a cable-stayed bay bridge. */}
      <group position={[110, 3, 5]}>
        <mesh receiveShadow><boxGeometry args={[132, 0.48, 4.8]} /><meshStandardMaterial color={road} roughness={0.72} metalness={0.22} /></mesh>
        {[-2.32, 2.32].map((z) => <mesh key={z} position={[0, 0.52, z]}><boxGeometry args={[132, 0.68, 0.12]} /><meshStandardMaterial color="#66777d" metalness={0.64} roughness={0.42} /></mesh>)}
        {[-0.65, 0.65].map((z) => <mesh key={z} position={[0, 0.26, z]}><boxGeometry args={[128, 0.025, 0.07]} /><meshBasicMaterial color="#efe0b8" /></mesh>)}
      </group>
      {[72, 101].map((x) => (
        <group key={x} position={[x, 3.2, 5]}>
          {[-1.75, 1.75].map((z) => <mesh key={z} position={[0, 5.1, z]}><boxGeometry args={[0.72, 10.2, 0.72]} /><meshStandardMaterial color={'#d2cec0'} roughness={0.54} metalness={0.38} /></mesh>)}
          <mesh position={[0, 9.2, 0]}><boxGeometry args={[0.7, 0.55, 4.3]} /><meshStandardMaterial color="#789098" metalness={0.58} /></mesh>
          <Cables />
        </group>
      ))}
      {/* On-ramp joining the bridge to the central street grid. */}
      <group position={[35, 1.55, 5]} rotation={[0, 0, 0.176]}>
        <mesh receiveShadow castShadow><boxGeometry args={[18.4, 0.42, 4.8]} /><meshStandardMaterial color={road} roughness={0.72} metalness={0.22} /></mesh>
        {[-2.32, 2.32].map((z) => <mesh key={z} position={[0, 0.46, z]}><boxGeometry args={[18.4, 0.5, 0.12]} /><meshStandardMaterial color="#66777d" metalness={0.64} roughness={0.42} /></mesh>)}
      </group>

      {[45, 54, 64, 82, 92, 112].map((x) => <mesh key={x} position={[x, 1.35, 5]}><cylinderGeometry args={[0.38, 0.5, 2.7, 8]} /><meshStandardMaterial color="#8b8d87" roughness={0.72} /></mesh>)}

      {/* Extended intercity railway and compact City 2 station. */}
      <mesh position={[110, 1.82, 19]}><boxGeometry args={[134, 0.18, 3.2]} /><meshStandardMaterial color="#394145" roughness={0.9} /></mesh>
      <instancedMesh ref={sleeperRef} args={[undefined, undefined, sleeperMatrices.length]}><boxGeometry args={[1, 1, 1]} /><meshStandardMaterial color="#5b4d40" roughness={0.88} /></instancedMesh>
      {[-0.72, 0.72].map((offset) => <mesh key={offset} position={[110, 2.05, 19 + offset]}><boxGeometry args={[134, 0.11, 0.1]} /><meshStandardMaterial color="#8a969a" metalness={0.84} roughness={0.3} /></mesh>)}
      {/* Harbour portal, where the surface line hands over to the raised bay line. */}
      <group position={[43, 0, 19]}>
        <mesh position={[0, 2.15, 0]} castShadow receiveShadow><boxGeometry args={[5, 4.3, 4.6]} /><meshStandardMaterial color="#c9c0ac" roughness={0.8} /></mesh>
        <mesh position={[0, 4.4, 0]} castShadow><boxGeometry args={[5.4, 0.2, 5]} /><meshStandardMaterial color="#6d7a80" roughness={0.5} metalness={0.4} /></mesh>
        {[-2.52, 2.52].map((x) => <mesh key={x} position={[x, x < 0 ? 1.5 : 2.95, 0]}><boxGeometry args={[0.06, x < 0 ? 2.8 : 2, 3.1]} /><meshStandardMaterial color="#15191e" roughness={0.9} /></mesh>)}
      </group>
      {[50, 57, 64, 71, 78, 85, 92].map((x) => <mesh key={x} position={[x, 0.8, 19]}><cylinderGeometry args={[0.36, 0.46, 1.9, 8]} /><meshStandardMaterial color="#8b8d87" roughness={0.72} /></mesh>)}
      <group position={[150, 2.12, 23]}>
        <mesh><boxGeometry args={[18, 0.18, 5.4]} /><meshStandardMaterial color={'#c9c3b4'} roughness={0.78} /></mesh>
        <mesh position={[0, 3.1, 0]}><boxGeometry args={[19, 0.2, 6.2]} /><meshStandardMaterial color={'#82aeb4'} transparent opacity={0.86} metalness={0.42} /></mesh>
        {[-8, -4, 0, 4, 8].map((x) => <mesh key={x} position={[x, 1.55, 0]}><boxGeometry args={[0.12, 3.1, 0.12]} /><meshStandardMaterial color="#69777b" metalness={0.62} /></mesh>)}
      </group>
      <group ref={trainRef} position={[58, 2.08, 19]}><SatelliteTrain lightsOn={lightsOn} /></group>

      {/* Distinct landmarks: civic crescent, technology campus, stadium, and observation tower. */}
      <group position={[139, 0.3, -11]}>
        <mesh><cylinderGeometry args={[7, 7, 0.32, 20, 1, false, 0.35, 4.9]} /><meshStandardMaterial color={'#e2d9c5'} roughness={0.62} /></mesh>
        <mesh position={[0, 2.3, 0]}><cylinderGeometry args={[3.2, 4.2, 4.5, 12]} /><meshStandardMaterial color={'#7da8b4'} metalness={0.34} roughness={0.42} /></mesh>
      </group>
      <group position={[114, 0.3, 27]}>
        {[-5, 0, 5].map((x, index) => <mesh key={x} position={[x, 2 + index * 0.35, 0]}><boxGeometry args={[4.2, 4 + index * 0.7, 9]} /><meshStandardMaterial color={['#d6cfbd', '#8fb5b5', '#b2bf9a'][index]} roughness={0.5} metalness={0.22} /></mesh>)}
      </group>
      <group position={[164, 0.35, 27]}>
        <mesh><cylinderGeometry args={[8, 8, 1.3, 20]} /><meshStandardMaterial color={'#d0a36d'} roughness={0.72} /></mesh>
        <mesh position={[0, 1.1, 0]}><torusGeometry args={[6.2, 0.32, 6, 24]} /><meshStandardMaterial color="#e1d8c4" roughness={0.55} /></mesh>
      </group>
      <group position={[137, 0.3, 43]}>
        <mesh position={[0, 9, 0]}><cylinderGeometry args={[0.9, 1.6, 18, 10]} /><meshStandardMaterial color={'#b9c5c0'} metalness={0.38} roughness={0.48} /></mesh>
        <mesh position={[0, 17.3, 0]}><cylinderGeometry args={[3.2, 2.6, 1.4, 12]} /><meshStandardMaterial color="#6ca3ad" emissive="#2f8292" emissiveIntensity={isNight ? 0.7 : 0.08} /></mesh>
      </group>

      {/* Large central park and waterfront marina. */}
      <group position={[139, 0.24, 28]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} scale={[10, 6.5, 1]}><circleGeometry args={[1, 24]} /><meshStandardMaterial color={'#68a878'} roughness={1} /></mesh>
        <mesh position={[0, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[9, 0.55, 1]}><planeGeometry args={[1, 1]} /><meshStandardMaterial color="#ded2b6" roughness={0.9} /></mesh>
      </group>
      <mesh position={[99, 0.35, -20]}><boxGeometry args={[13, 0.35, 3]} /><meshStandardMaterial color={'#b69a74'} roughness={0.74} /></mesh>
      <group ref={ferryRef} position={[92, 0.25, -25]} rotation={[0, Math.PI / 2, 0]}>
        <mesh><boxGeometry args={[1.8, 0.55, 5]} /><meshStandardMaterial color="#e4e2d8" roughness={0.5} metalness={0.3} /></mesh>
        <mesh position={[0, 0.65, 0]}><boxGeometry args={[1.3, 0.75, 2.4]} /><meshStandardMaterial color="#6e9eaa" roughness={0.34} metalness={0.4} /></mesh>
      </group>

      <instancedMesh ref={vehicleBodyRef} args={[undefined, undefined, highwayVehicles.length]}><boxGeometry args={[1, 1, 1]} /><meshStandardMaterial roughness={0.42} metalness={0.36} /></instancedMesh>
      <instancedMesh ref={vehicleWindowRef} args={[undefined, undefined, highwayVehicles.length]}><boxGeometry args={[1, 1, 1]} /><meshStandardMaterial color="#17323e" emissive="#214c5b" emissiveIntensity={lightsOn ? 0.55 : 0.08} /></instancedMesh>
    </group>
  )
}

