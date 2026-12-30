import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { buildingsData } from '../../data/buildings'
import { vehiclesData } from '../../data/vehicles'
import { useCityStore } from '../../store/useCityStore'
import { Building } from './Building'
import { Road } from './Road'
import { Sidewalk } from './Sidewalk'
import { InstancedTrees } from './InstancedTrees'
import { StreetLight } from './StreetLight'
import { TrafficLight } from './TrafficLight'
import { Vehicle } from './Vehicle'
import { CityBase } from './CityBase'
import { StreetDetails } from './StreetDetails'

export function City() {
  const roadWidth = 1.5
  const sidewalkWidth = 0.4
  const citySize = 30

  // Sidewalk offsets
  const innerOffset = 5 - 0.75 - sidewalkWidth / 2 // 4.05
  const outerOffset = 5 + 0.75 + sidewalkWidth / 2 // 5.95

  // Retrieve simulation state and phase hooks
  const phase = useCityStore((state) => state.trafficLightPhase)
  const tickTrafficLight = useCityStore((state) => state.tickTrafficLight)
  const isSimulationRunning = useCityStore((state) => state.isSimulationRunning)
  const simulationSpeed = useCityStore((state) => state.simulationSpeed)
  const activeEvent = useCityStore((state) => state.activeEvent)

  // Accumulators and markers
  const elapsedSimTime = useRef(0)
  const accidentMarkerRef = useRef<THREE.Group>(null)
  const accidentLightRef = useRef<THREE.PointLight>(null)

  // Frame-driven animation tick
  useFrame((state, delta) => {
    // 1. Tick traffic lights if running
    if (isSimulationRunning) {
      elapsedSimTime.current += delta * simulationSpeed

      const isYellow = phase === 1 || phase === 3
      const threshold = isYellow ? 2.0 : 5.0

      if (elapsedSimTime.current >= threshold) {
        elapsedSimTime.current = 0
        tickTrafficLight()
      }
    }

    // 2. Pulse the accident warning marker (independent of simulation freeze for visual feedback)
    if (activeEvent === 'accident' && accidentMarkerRef.current) {
      const time = state.clock.getElapsedTime()
      const pulse = 1.0 + Math.sin(time * 6) * 0.2
      accidentMarkerRef.current.scale.set(pulse, pulse, 1)
      if (accidentLightRef.current) {
        accidentLightRef.current.intensity = 1.25 + Math.sin(time * 6) * 0.45
      }
    }
  })

  // Tree locations
  const treePositions: [number, number, number][] = [
    [-14, 0, -outerOffset],
    [-10, 0, -outerOffset],
    [-outerOffset, 0, -14],
    [-outerOffset, 0, -10],
    [14, 0, -outerOffset],
    [10, 0, -outerOffset],
    [outerOffset, 0, -14],
    [outerOffset, 0, -10],
    [-14, 0, outerOffset],
    [-10, 0, outerOffset],
    [-outerOffset, 0, 14],
    [-outerOffset, 0, 10],
    [14, 0, outerOffset],
    [10, 0, outerOffset],
    [outerOffset, 0, 14],
    [outerOffset, 0, 10],
    [-innerOffset, 0, 0],
    [-innerOffset, 0, 2],
    [innerOffset, 0, 0],
    [innerOffset, 0, 2],
    [0, 0, -innerOffset],
    [2, 0, -innerOffset],
    [0, 0, innerOffset],
    [2, 0, innerOffset],
  ]

  // Streetlight locations (illumination)
  const streetLightPositions: { pos: [number, number, number]; rotY: number }[] = [
    { pos: [-innerOffset, 0, -12], rotY: 0 },
    { pos: [-innerOffset, 0, -2], rotY: 0 },
    { pos: [-innerOffset, 0, 8], rotY: 0 },
    { pos: [innerOffset, 0, -12], rotY: Math.PI },
    { pos: [innerOffset, 0, -2], rotY: Math.PI },
    { pos: [innerOffset, 0, 8], rotY: Math.PI },
    { pos: [-12, 0, -innerOffset], rotY: -Math.PI / 2 },
    { pos: [-2, 0, -innerOffset], rotY: -Math.PI / 2 },
    { pos: [8, 0, -innerOffset], rotY: -Math.PI / 2 },
    { pos: [-12, 0, innerOffset], rotY: Math.PI / 2 },
    { pos: [-2, 0, innerOffset], rotY: Math.PI / 2 },
    { pos: [8, 0, innerOffset], rotY: Math.PI / 2 },
  ]

  // Traffic Light coordinates: Placed at the 4 main intersections
  const trafficLightPositions: {
    pos: [number, number, number]
    dir: 'NS' | 'EW'
    rotY: number
  }[] = [
    { pos: [-outerOffset, 0, -6.1], dir: 'NS', rotY: 0 },
    { pos: [-6.1, 0, -outerOffset], dir: 'EW', rotY: -Math.PI / 2 },
    { pos: [innerOffset, 0, -6.1], dir: 'NS', rotY: 0 },
    { pos: [6.1, 0, -innerOffset], dir: 'EW', rotY: Math.PI / 2 },
    { pos: [-outerOffset, 0, 6.1], dir: 'NS', rotY: Math.PI },
    { pos: [-6.1, 0, innerOffset], dir: 'EW', rotY: -Math.PI / 2 },
    { pos: [innerOffset, 0, 6.1], dir: 'NS', rotY: Math.PI },
    { pos: [6.1, 0, outerOffset], dir: 'EW', rotY: Math.PI / 2 },
  ]

  return (
    <group>
      <CityBase />
      <StreetDetails />

      {/* 1. Road Networks */}
      <Road position={[-5, 0, 0]} width={roadWidth} length={citySize} direction="vertical" />
      <Road position={[5, 0, 0]} width={roadWidth} length={citySize} direction="vertical" />
      <Road position={[0, 0, -5]} width={roadWidth} length={citySize} direction="horizontal" />
      <Road position={[0, 0, 5]} width={roadWidth} length={citySize} direction="horizontal" />

      {/* 2. Flanking Walkways (Sidewalks) */}
      <Sidewalk position={[-outerOffset, 0, 0]} width={sidewalkWidth} length={citySize} direction="vertical" />
      <Sidewalk position={[-innerOffset, 0, 0]} width={sidewalkWidth} length={citySize} direction="vertical" />
      <Sidewalk position={[innerOffset, 0, 0]} width={sidewalkWidth} length={citySize} direction="vertical" />
      <Sidewalk position={[outerOffset, 0, 0]} width={sidewalkWidth} length={citySize} direction="vertical" />
      <Sidewalk position={[0, 0, -outerOffset]} width={sidewalkWidth} length={citySize} direction="horizontal" />
      <Sidewalk position={[0, 0, -innerOffset]} width={sidewalkWidth} length={citySize} direction="horizontal" />
      <Sidewalk position={[0, 0, innerOffset]} width={sidewalkWidth} length={citySize} direction="horizontal" />
      <Sidewalk position={[0, 0, outerOffset]} width={sidewalkWidth} length={citySize} direction="horizontal" />

      {/* 3. Vegetation (Trees) */}
      <InstancedTrees positions={treePositions} />

      {/* 4. Infrastructure (Street Lights) */}
      {streetLightPositions.map((light, index) => (
          <StreetLight
            key={`light-${index}`}
            position={light.pos}
            rotationY={light.rotY}
            castsLight={index % 3 === 1}
          />
      ))}

      {/* 5. Traffic Lights */}
      {trafficLightPositions.map((light, index) => (
        <TrafficLight
          key={`traffic-light-${index}`}
          position={light.pos}
          direction={light.dir}
          rotationY={light.rotY}
        />
      ))}

      {/* 6. Moving Vehicles */}
      {vehiclesData.map((vehicle) => (
        <Vehicle key={vehicle.id} data={vehicle} />
      ))}

      {/* 7. Traffic Accident Warning Marker (pulse at Southwest Intersection) */}
      {activeEvent === 'accident' && (
        <group ref={accidentMarkerRef} position={[-5, 0.06, 5]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.56, 0.74, 32]} />
            <meshBasicMaterial color="#ffc857" side={THREE.DoubleSide} transparent opacity={0.92} toneMapped={false} />
          </mesh>
          <mesh position={[0, 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.48, 32]} />
            <meshBasicMaterial color="#f59e0b" side={THREE.DoubleSide} transparent opacity={0.14} depthWrite={false} />
          </mesh>
          <mesh position={[0, 0.48, 0]}>
            <octahedronGeometry args={[0.16, 0]} />
            <meshStandardMaterial color="#fff0ad" emissive="#f59e0b" emissiveIntensity={3} toneMapped={false} />
          </mesh>
          <pointLight ref={accidentLightRef} position={[0, 0.5, 0]} color="#f59e0b" intensity={1.4} distance={3} decay={2} />
        </group>
      )}

      {/* 8. Districts & Buildings */}
      {buildingsData.map((building) => (
        <Building key={building.id} data={building} />
      ))}
    </group>
  )
}

import * as THREE from 'three'
