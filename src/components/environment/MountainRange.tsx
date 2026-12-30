import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { useCityStore } from '../../store/useCityStore'
import { terrainHeightAt } from './terrainUtils'

interface MountainDefinition {
  position: [number, number]
  radius: number
  height: number
  rotation: number
}

const farMountains: MountainDefinition[] = [
  { position: [-67, -29], radius: 13, height: 18, rotation: 0.2 },
  { position: [-48, -58], radius: 16, height: 24, rotation: -0.35 },
  { position: [-20, -70], radius: 14, height: 20, rotation: 0.42 },
  { position: [10, -73], radius: 18, height: 27, rotation: -0.18 },
  { position: [41, -62], radius: 15, height: 22, rotation: 0.5 },
  { position: [66, -39], radius: 17, height: 25, rotation: -0.44 },
  { position: [73, -8], radius: 12, height: 18, rotation: 0.14 },
]

const nearMountains: MountainDefinition[] = [
  { position: [-54, -23], radius: 10, height: 14, rotation: -0.24 },
  { position: [-36, -48], radius: 12, height: 18, rotation: 0.38 },
  { position: [-6, -58], radius: 11, height: 16, rotation: -0.52 },
  { position: [24, -55], radius: 13, height: 20, rotation: 0.28 },
  { position: [49, -38], radius: 11, height: 16, rotation: -0.16 },
  { position: [58, -12], radius: 9, height: 13, rotation: 0.46 },
]

function createMountainGeometry(radius: number, height: number, seed: number) {
  const segments = 7
  const vertices: number[] = []
  const indices: number[] = []

  for (let ring = 0; ring < 2; ring += 1) {
    const ringHeight = ring === 0 ? 0 : height * (0.38 + (seed % 3) * 0.035)
    const ringRadius = ring === 0 ? radius : radius * 0.58

    for (let index = 0; index < segments; index += 1) {
      const angle = (index / segments) * Math.PI * 2
      const irregularity = 0.84 + ((Math.sin(index * 4.71 + seed * 1.93) + 1) * 0.5) * 0.28
      vertices.push(
        Math.cos(angle) * ringRadius * irregularity,
        ringHeight + Math.sin(index * 2.17 + seed) * height * 0.035,
        Math.sin(angle) * ringRadius * irregularity,
      )
    }
  }

  const peakIndex = vertices.length / 3
  vertices.push(
    Math.sin(seed * 2.13) * radius * 0.13,
    height,
    Math.cos(seed * 1.67) * radius * 0.11,
  )

  for (let index = 0; index < segments; index += 1) {
    const next = (index + 1) % segments
    indices.push(index, next, segments + next)
    indices.push(index, segments + next, segments + index)
    indices.push(segments + index, segments + next, peakIndex)
  }

  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  return geometry
}

function ProceduralMountain({
  mountain,
  color,
  opacity,
  seed,
}: {
  mountain: MountainDefinition
  color: string
  opacity: number
  seed: number
}) {
  const geometry = useMemo(
    () => createMountainGeometry(mountain.radius, mountain.height, seed),
    [mountain.height, mountain.radius, seed],
  )

  useEffect(() => () => geometry.dispose(), [geometry])

  const [x, z] = mountain.position
  return (
    <mesh
      geometry={geometry}
      position={[x, terrainHeightAt(x, z), z]}
      rotation={[0, mountain.rotation, 0]}
    >
      <meshStandardMaterial
        color={color}
        roughness={1}
        metalness={0}
        flatShading
        transparent
        opacity={opacity}
      />
    </mesh>
  )
}

function MountainLayer({
  mountains,
  color,
  opacity,
}: {
  mountains: MountainDefinition[]
  color: string
  opacity: number
}) {
  return (
    <group>
      {mountains.map((mountain, index) => {
        return (
          <ProceduralMountain
            key={`${mountain.position[0]}-${mountain.position[1]}`}
            mountain={mountain}
            color={color}
            opacity={opacity}
            seed={index + (mountains === farMountains ? 19 : 3)}
          />
        )
      })}
    </group>
  )
}

export function MountainRange() {
  const weatherMode = useCityStore((state) => state.weatherMode)
  const timeOfDay = useCityStore((state) => state.timeOfDay)
  const isNight = timeOfDay === 'night'

  const nearColor = isNight
    ? '#080d13'
    : weatherMode === 'rain'
      ? '#1d2930'
      : weatherMode === 'fog'
        ? '#7f8988'
        : '#617b89'
  const farColor = isNight ? '#050910' : weatherMode === 'rain' ? '#4c5e67' : '#78919d'
  const weatherOpacity = weatherMode === 'fog' ? 0.34 : weatherMode === 'rain' ? 0.72 : 0.86

  return (
    <group>
      <MountainLayer mountains={farMountains} color={farColor} opacity={weatherOpacity * 0.72} />
      <MountainLayer mountains={nearMountains} color={nearColor} opacity={weatherOpacity} />
    </group>
  )
}
