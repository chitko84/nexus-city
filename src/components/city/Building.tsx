import { useMemo, useRef, useState } from 'react'
import type { BuildingData } from '../../data/buildings'
import { Edges } from '@react-three/drei'
import { useCityStore } from '../../store/useCityStore'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { BuildingWindows } from './BuildingWindows'
import { BuildingEntrance } from './BuildingEntrance'

interface BuildingProps {
  data: BuildingData
}

export function Building({ data }: BuildingProps) {
  const { id, width, height, depth, type, theme, position } = data
  const [hovered, setHovered] = useState(false)

  // Material and group references for animations
  const materialRef = useRef<THREE.MeshStandardMaterial>(null)
  const materialRef2 = useRef<THREE.MeshStandardMaterial>(null) // Tiered top
  const particleGroupRef = useRef<THREE.Group>(null)

  // Retrieve states from Zustand store
  const selectedBuildingId = useCityStore((state) => state.selectedBuildingId)
  const selectBuilding = useCityStore((state) => state.selectBuilding)
  const activeEvent = useCityStore((state) => state.activeEvent)
  const timeOfDay = useCityStore((state) => state.timeOfDay)

  const isSelected = selectedBuildingId === id
  const isFireTarget = activeEvent === 'fire' && id === 'b2-1'
  const isPowerOutage = activeEvent === 'powerOutage'
  const isNight = timeOfDay === 'night'

  // Identify odd index buildings (e.g. b1-1, b2-1, b3-1, b4-1, etc.)
  const isOddBuilding = parseInt(id.split('-')[1]) % 2 !== 0
  const isBlackedOut = isPowerOutage && isOddBuilding

  // Define theme-based materials and colors
  let materialColor = isNight ? '#141e2b' : '#8b9998'
  let roughness = isNight ? 0.68 : 0.62
  let metalness = 0.28
  let baseEdgeColor = isNight ? '#334b60' : '#b8c6c2'
  let baseEmissive = isNight ? '#07111d' : '#273b3d'

  switch (theme) {
    case 'steel':
      materialColor = isNight ? '#2a3541' : '#a4aaab'
      roughness = 0.46
      metalness = 0.68
      baseEdgeColor = isNight ? '#637588' : '#d8d4c8'
      baseEmissive = isNight ? '#0a1017' : '#3c4446'
      break
    case 'glass':
      materialColor = isNight ? '#10283b' : '#6f9fb3'
      roughness = 0.2
      metalness = 0.72
      baseEdgeColor = isNight ? '#2c8eaa' : '#b8e2e7'
      baseEmissive = isNight ? '#062334' : '#2f6675'
      break
    case 'dark':
    default:
      break
  }

  // Adjust material properties based on blackouts or fire events
  if (isBlackedOut) {
    materialColor = '#090d16'
    roughness = 0.9
    metalness = 0.0
    baseEdgeColor = '#1e293b'
  } else if (isFireTarget) {
    materialColor = '#b91c1c'
    roughness = 0.5
    metalness = 0.1
  }

  // Emergency > selected > hover keeps interaction states visually unambiguous.
  const edgeColor = isFireTarget
    ? '#ff4d4d'
    : isSelected
      ? '#f5b942'
      : hovered
        ? '#61dafb'
        : baseEdgeColor

  // Subtle face glow calculation (Disabled during blackouts)
  let emissiveColor = isSelected ? '#3b2708' : hovered ? '#082b38' : baseEmissive
  if (isBlackedOut) {
    emissiveColor = '#000000'
  } else if (isFireTarget) {
    emissiveColor = '#b91c1c' // Bright red fire face glow
  }

  // Particle positions ref for fire effect
  const particles = useMemo(() => {
    return Array.from({ length: 8 }).map((_, i) => ({
      x: Math.sin((i + 1) * 2.31) * width * 0.26,
      z: Math.cos((i + 1) * 1.73) * depth * 0.26,
      speed: 1.1 + ((i * 7) % 5) * 0.22,
      yOffset: i * 0.34,
    }))
  }, [width, depth])

  useFrame((state) => {
    // 1. Animate Fire pulsing glow and rising spark particles
    if (isFireTarget) {
      const time = state.clock.getElapsedTime()
      const pulse = 1.0 + Math.sin(time * 8) * 0.6

      if (materialRef.current) {
        materialRef.current.emissiveIntensity = pulse
      }
      if (materialRef2.current) {
        materialRef2.current.emissiveIntensity = pulse
      }

      // Animate particles if simulation is active
      const { isSimulationRunning, simulationSpeed } = useCityStore.getState()
      if (particleGroupRef.current && isSimulationRunning) {
        const speedFactor = Math.min(simulationSpeed, 4.0)
        particleGroupRef.current.children.forEach((child, index) => {
          const p = particles[index]
          // Staggered Y position calculation using time and individual speeds
          const lifeTime = (time * p.speed * speedFactor + p.yOffset) % 2.5
          child.position.y = height / 2 + lifeTime
          child.position.x = p.x + Math.sin(time * 3 + index) * 0.15
          child.position.z = p.z + Math.cos(time * 3 + index) * 0.15
          // Shrink as it rises
          const scale = Math.max(0.1, 1 - lifeTime / 2.5)
          child.scale.setScalar(scale)
        })
      }
    }
  })

  // Hook up hover styling handlers
  const handlePointerOver = (e: any) => {
    if (isBlackedOut) return
    e.stopPropagation()
    setHovered(true)
    document.body.style.cursor = 'pointer'
  }

  const handlePointerOut = () => {
    setHovered(false)
    document.body.style.cursor = 'auto'
  }

  const handleClick = (e: any) => {
    if (isBlackedOut) return
    e.stopPropagation()
    selectBuilding(id)
  }

  const materialProps = {
    color: materialColor,
    roughness: roughness,
    metalness: metalness,
    emissive: emissiveColor,
    emissiveIntensity: isSelected || hovered ? 0.75 : theme === 'glass' ? 0.45 : 0.22,
  }

  return (
    <group
      position={position}
      onPointerOver={handlePointerOver}
      onPointerOut={handlePointerOut}
      onClick={handleClick}
    >
      {/* Visual representation based on type */}
      {type === 'tiered' && (
        <group>
          {/* Base Tier */}
          <mesh position={[0, (height * 0.4) / 2 - height / 2, 0]} castShadow receiveShadow>
            <boxGeometry args={[width, height * 0.4, depth]} />
            <meshStandardMaterial ref={materialRef} {...materialProps} />
            <Edges threshold={15} color={edgeColor} />
          </mesh>

          {/* Top Tier */}
          <mesh
            position={[0, height * 0.4 + (height * 0.6) / 2 - height / 2, 0]}
            castShadow
            receiveShadow
          >
            <boxGeometry args={[width * 0.75, height * 0.6, depth * 0.75]} />
            <meshStandardMaterial ref={materialRef2} {...materialProps} />
            <Edges threshold={15} color={edgeColor} />
          </mesh>
        </group>
      )}

      {type === 'tower' && (
        <group>
          {/* Main Tower Column */}
          <mesh position={[0, (height * 0.9) / 2 - height / 2, 0]} castShadow receiveShadow>
            <boxGeometry args={[width * 0.8, height * 0.9, depth * 0.8]} />
            <meshStandardMaterial ref={materialRef} {...materialProps} />
            <Edges threshold={15} color={edgeColor} />
          </mesh>

          {/* Spire Cap */}
          <mesh position={[0, height * 0.9 + (height * 0.1) / 2 - height / 2, 0]} castShadow>
            <coneGeometry args={[(width * 0.8) / 2, height * 0.1, 4]} />
            <meshStandardMaterial color="#334155" roughness={0.1} metalness={0.9} />
            <Edges threshold={15} color={edgeColor} />
          </mesh>

          {/* Red warning light on spire (deactivated during blackouts) */}
          {!isBlackedOut && (
            <mesh position={[0, height / 2 + 0.05, 0]}>
              <sphereGeometry args={[0.085, 8, 6]} />
              <meshStandardMaterial
                color="#ff7474"
                emissive="#ef233c"
                emissiveIntensity={2.8}
                toneMapped={false}
              />
            </mesh>
          )}
        </group>
      )}

      {type === 'standard' && (
        <mesh castShadow receiveShadow>
          <boxGeometry args={[width, height, depth]} />
          <meshStandardMaterial ref={materialRef} {...materialProps} />
          <Edges threshold={15} color={edgeColor} />
        </mesh>
      )}

      <BuildingWindows building={data} blackedOut={isBlackedOut} />
      <BuildingEntrance building={data} blackedOut={isBlackedOut} />

      {data.use === 'hospital' && !isBlackedOut && (
        <group position={[0, 0.45, depth / 2 + 0.045]}>
          <mesh>
            <boxGeometry args={[0.12, 0.62, 0.04]} />
            <meshStandardMaterial color="#ff6b6b" emissive="#dc2626" emissiveIntensity={1.6} toneMapped={false} />
          </mesh>
          <mesh>
            <boxGeometry args={[0.46, 0.12, 0.045]} />
            <meshStandardMaterial color="#ff6b6b" emissive="#dc2626" emissiveIntensity={1.6} toneMapped={false} />
          </mesh>
        </group>
      )}

      {/* Spark particles for fire target */}
      {isFireTarget && (
        <group>
          <group ref={particleGroupRef}>
            {particles.map((_, idx) => (
              <mesh key={`fire-p-${idx}`}>
                <sphereGeometry args={[0.12, 4, 4]} />
                <meshStandardMaterial color="#ffb347" emissive="#ff5a1f" emissiveIntensity={3} toneMapped={false} />
              </mesh>
            ))}
          </group>
          <pointLight position={[0, height / 2 + 0.8, 0]} color="#ff5a1f" intensity={3.2} distance={6} decay={2} />
        </group>
      )}
    </group>
  )
}
