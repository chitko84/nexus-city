import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import type { VehicleData } from '../../data/vehicles'
import { useCityStore } from '../../store/useCityStore'
import * as THREE from 'three'

interface VehicleProps {
  data: VehicleData
}

export function Vehicle({ data }: VehicleProps) {
  const { id, type, speed, direction, axis, laneOffset, startPos } = data
  const groupRef = useRef<THREE.Group>(null)

  // Track dynamic position using a ref for maximum frame-rate performance
  const positionVal = useRef(startPos)
  const currentSpeed = useRef(speed)

  // Retrieve simulation parameters and phase states
  const phase = useCityStore((state) => state.trafficLightPhase)
  const isSimulationRunning = useCityStore((state) => state.isSimulationRunning)
  const simulationSpeed = useCityStore((state) => state.simulationSpeed)
  const activeEvent = useCityStore((state) => state.activeEvent)
  const timeOfDay = useCityStore((state) => state.timeOfDay)
  const weatherMode = useCityStore((state) => state.weatherMode)

  useFrame((_, delta) => {
    // 1. Pause calculation if simulation is frozen
    if (!isSimulationRunning || !groupRef.current) return

    const pos = positionVal.current
    let stopMovement = false

    // 2. Traffic accident stoppages near Southwest intersection (X = -5, Z = 5)
    if (activeEvent === 'accident') {
      const nearWestRoad = Math.abs(laneOffset - (-5)) < 0.5 // X road lane
      const nearSouthRoad = Math.abs(laneOffset - 5) < 0.5 // Z road lane

      if (axis === 'z' && nearWestRoad) {
        // Approaching Z = 5 intersection on X = -5 road
        if (direction === 1 && pos >= 2.5 && pos < 4.2) {
          positionVal.current = 3.6
          stopMovement = true
        } else if (direction === -1 && pos <= 7.5 && pos > 5.8) {
          positionVal.current = 6.2
          stopMovement = true
        }
      } else if (axis === 'x' && nearSouthRoad) {
        // Approaching X = -5 intersection on Z = 5 road
        if (direction === 1 && pos >= -7.5 && pos < -5.8) {
          positionVal.current = -6.2
          stopMovement = true
        } else if (direction === -1 && pos <= -2.5 && pos > -4.2) {
          positionVal.current = -3.8
          stopMovement = true
        }
      }
    }

    // 3. Traffic Light checking (regular operations)
    if (!stopMovement) {
      const isNS = axis === 'z'
      const shouldStopLight = isNS
        ? phase === 1 || phase === 2 || phase === 3
        : phase === 0 || phase === 1 || phase === 3

      if (shouldStopLight) {
        if (direction === 1) {
          if (pos >= -7.2 && pos < -5.9) {
            positionVal.current = -6.0
            stopMovement = true
          } else if (pos >= 2.8 && pos < 4.1) {
            positionVal.current = 4.0
            stopMovement = true
          }
        } else {
          if (pos <= 7.2 && pos > 5.9) {
            positionVal.current = 6.0
            stopMovement = true
          } else if (pos <= -2.8 && pos > -4.1) {
            positionVal.current = -4.0
            stopMovement = true
          }
        }
      }
    }

    // 4. Apply speed and position updates scaled by simulationSpeed
    if (!stopMovement) {
      const startAlpha = Math.min(0.1 * simulationSpeed, 1.0)
      currentSpeed.current = THREE.MathUtils.lerp(currentSpeed.current, speed, startAlpha)
      positionVal.current += direction * currentSpeed.current * delta * simulationSpeed
    } else {
      const stopAlpha = Math.min(0.25 * simulationSpeed, 1.0)
      currentSpeed.current = THREE.MathUtils.lerp(currentSpeed.current, 0, stopAlpha)
    }

    // 5. Reset/Loop when vehicle exits city boundary
    const boundary = 16
    if (direction === 1 && positionVal.current > boundary) {
      positionVal.current = -boundary
    } else if (direction === -1 && positionVal.current < -boundary) {
      positionVal.current = boundary
    }

    // 6. Apply coordinates to 3D mesh transform
    if (axis === 'z') {
      groupRef.current.position.set(laneOffset, 0, positionVal.current)
    } else {
      groupRef.current.position.set(positionVal.current, 0, laneOffset)
    }
  })

  // Calculate rotation based on travel axis and direction
  let rotationY = 0
  if (axis === 'z') {
    rotationY = direction === 1 ? 0 : Math.PI
  } else {
    rotationY = direction === 1 ? Math.PI / 2 : -Math.PI / 2
  }

  // Model color and dimensions based on vehicle type
  let baseColor = '#ef4444'
  if (type === 'taxi') baseColor = '#fbbf24'
  else if (type === 'bus') baseColor = '#0d9488'
  else {
    baseColor = parseInt(id.split('-')[1]) % 2 === 0 ? '#3b82f6' : '#ef4444'
  }

  const lightsOn = timeOfDay === 'night' || weatherMode === 'rain'
  const halfLength = type === 'bus' ? 0.6 : type === 'taxi' ? 0.325 : 0.3
  const lightX = type === 'bus' ? 0.14 : 0.11
  const lightY = type === 'bus' ? 0.24 : 0.16

  return (
    <group ref={groupRef} rotation={[0, rotationY, 0]}>
      {type === 'bus' && (
        <group>
          <mesh position={[0, 0.28, 0]} castShadow>
            <boxGeometry args={[0.42, 0.45, 1.2]} />
            <meshStandardMaterial color={baseColor} roughness={0.34} metalness={0.38} />
          </mesh>
          <mesh position={[0, 0.38, 0]}>
            <boxGeometry args={[0.43, 0.12, 1.1]} />
            <meshStandardMaterial color="#08131f" roughness={0.16} metalness={0.58} emissive="#071522" emissiveIntensity={lightsOn ? 0.5 : 0.12} />
          </mesh>
          <mesh position={[-0.2, 0.08, -0.4]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.08, 0.08, 0.05, 6]} />
            <meshStandardMaterial color="#1e293b" />
          </mesh>
          <mesh position={[0.2, 0.08, -0.4]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.08, 0.08, 0.05, 6]} />
            <meshStandardMaterial color="#1e293b" />
          </mesh>
          <mesh position={[-0.2, 0.08, 0.4]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.08, 0.08, 0.05, 6]} />
            <meshStandardMaterial color="#1e293b" />
          </mesh>
          <mesh position={[0.2, 0.08, 0.4]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.08, 0.08, 0.05, 6]} />
            <meshStandardMaterial color="#1e293b" />
          </mesh>
        </group>
      )}

      {type === 'taxi' && (
        <group>
          <mesh position={[0, 0.15, 0]} castShadow>
            <boxGeometry args={[0.34, 0.2, 0.65]} />
            <meshStandardMaterial color={baseColor} roughness={0.34} metalness={0.38} />
          </mesh>
          <mesh position={[0, 0.27, -0.05]} castShadow>
            <boxGeometry args={[0.28, 0.12, 0.3]} />
            <meshStandardMaterial color="#08131f" roughness={0.16} metalness={0.58} emissive="#071522" emissiveIntensity={lightsOn ? 0.5 : 0.12} />
          </mesh>
          <mesh position={[0, 0.35, -0.05]}>
            <boxGeometry args={[0.08, 0.05, 0.15]} />
            <meshStandardMaterial color="#fff7cc" emissive="#fbbf24" emissiveIntensity={lightsOn ? 2.4 : 0.8} toneMapped={false} />
          </mesh>
          <mesh position={[-0.16, 0.06, -0.2]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.06, 0.06, 0.04, 6]} />
            <meshStandardMaterial color="#1e293b" />
          </mesh>
          <mesh position={[0.16, 0.06, -0.2]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.06, 0.06, 0.04, 6]} />
            <meshStandardMaterial color="#1e293b" />
          </mesh>
          <mesh position={[-0.16, 0.06, 0.2]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.06, 0.06, 0.04, 6]} />
            <meshStandardMaterial color="#1e293b" />
          </mesh>
          <mesh position={[0.16, 0.06, 0.2]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.06, 0.06, 0.04, 6]} />
            <meshStandardMaterial color="#1e293b" />
          </mesh>
        </group>
      )}

      {type === 'car' && (
        <group>
          <mesh position={[0, 0.15, 0]} castShadow>
            <boxGeometry args={[0.34, 0.18, 0.6]} />
            <meshStandardMaterial color={baseColor} roughness={0.34} metalness={0.38} />
          </mesh>
          <mesh position={[0, 0.26, -0.05]} castShadow>
            <boxGeometry args={[0.28, 0.12, 0.28]} />
            <meshStandardMaterial color="#08131f" roughness={0.16} metalness={0.58} emissive="#071522" emissiveIntensity={lightsOn ? 0.5 : 0.12} />
          </mesh>
          <mesh position={[-0.16, 0.06, -0.18]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.06, 0.06, 0.04, 6]} />
            <meshStandardMaterial color="#1e293b" />
          </mesh>
          <mesh position={[0.16, 0.06, -0.18]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.06, 0.06, 0.04, 6]} />
            <meshStandardMaterial color="#1e293b" />
          </mesh>
          <mesh position={[-0.16, 0.06, 0.18]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.06, 0.06, 0.04, 6]} />
            <meshStandardMaterial color="#1e293b" />
          </mesh>
          <mesh position={[0.16, 0.06, 0.18]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.06, 0.06, 0.04, 6]} />
            <meshStandardMaterial color="#1e293b" />
          </mesh>
        </group>
      )}

      {[-lightX, lightX].map((x) => (
        <mesh key={`head-${x}`} position={[x, lightY, halfLength + 0.012]}>
          <boxGeometry args={[0.065, 0.045, 0.025]} />
          <meshStandardMaterial
            color={lightsOn ? '#fff6c7' : '#7a806f'}
            emissive="#fff0a8"
            emissiveIntensity={lightsOn ? 3.5 : 0.12}
            toneMapped={false}
          />
        </mesh>
      ))}

      {[-lightX, lightX].map((x) => (
        <mesh key={`tail-${x}`} position={[x, lightY, -halfLength - 0.012]}>
          <boxGeometry args={[0.06, 0.04, 0.025]} />
          <meshStandardMaterial
            color="#ff4d4d"
            emissive="#ef233c"
            emissiveIntensity={lightsOn ? 2.8 : 0.45}
            toneMapped={false}
          />
        </mesh>
      ))}

      <mesh
        position={[0, 0.012, halfLength + 0.72]}
        rotation={[-Math.PI / 2, 0, 0]}
        visible={lightsOn}
      >
        <planeGeometry args={[type === 'bus' ? 0.58 : 0.46, 1.25]} />
        <meshBasicMaterial
          color="#fff1ad"
          transparent
          opacity={timeOfDay === 'night' ? 0.075 : 0.035}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
    </group>
  )
}
