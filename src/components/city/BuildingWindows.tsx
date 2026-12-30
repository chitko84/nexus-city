import { useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import type { BuildingData } from '../../data/buildings'
import { useCityStore } from '../../store/useCityStore'

interface BuildingWindowsProps {
  building: BuildingData
  blackedOut: boolean
}

interface BuildingSegment {
  width: number
  height: number
  depth: number
  centerY: number
}

interface WindowLayers {
  bright: THREE.Matrix4[]
  dim: THREE.Matrix4[]
  off: THREE.Matrix4[]
}

function createWindowMatrices(building: BuildingData) {
  const { width, height, depth, type, id } = building
  const seed = id.split('').reduce((total, character) => total + character.charCodeAt(0), 0)
  const segments: BuildingSegment[] =
    type === 'tiered'
      ? [
          { width, height: height * 0.4, depth, centerY: -height * 0.3 },
          { width: width * 0.75, height: height * 0.6, depth: depth * 0.75, centerY: height * 0.2 },
        ]
      : type === 'tower'
        ? [{ width: width * 0.8, height: height * 0.9, depth: depth * 0.8, centerY: -height * 0.05 }]
        : [{ width, height, depth, centerY: 0 }]

  const matrices: WindowLayers = { bright: [], dim: [], off: [] }
  const quaternion = new THREE.Quaternion()
  const scale = new THREE.Vector3(1, 1, 1)

  const addFacade = (
    segment: BuildingSegment,
    face: 'front' | 'back' | 'left' | 'right',
  ) => {
    const horizontalSize = face === 'front' || face === 'back' ? segment.width : segment.depth
    const columns = Math.max(2, Math.min(7, Math.floor(horizontalSize / 0.58)))
    const floors = Math.max(1, Math.floor(segment.height / 0.68))
    const horizontalStep = horizontalSize / (columns + 1)
    const verticalStep = segment.height / (floors + 1)

    for (let floor = 1; floor <= floors; floor += 1) {
      for (let column = 1; column <= columns; column += 1) {
        const horizontal = -horizontalSize / 2 + horizontalStep * column
        const y = segment.centerY - segment.height / 2 + verticalStep * floor
        const position = new THREE.Vector3()
        let rotationY = 0

        if (face === 'front') position.set(horizontal, y, segment.depth / 2 + 0.021)
        if (face === 'back') {
          position.set(-horizontal, y, -segment.depth / 2 - 0.021)
          rotationY = Math.PI
        }
        if (face === 'right') {
          position.set(segment.width / 2 + 0.021, y, -horizontal)
          rotationY = Math.PI / 2
        }
        if (face === 'left') {
          position.set(-segment.width / 2 - 0.021, y, horizontal)
          rotationY = -Math.PI / 2
        }

        quaternion.setFromAxisAngle(THREE.Object3D.DEFAULT_UP, rotationY)
        const matrix = new THREE.Matrix4().compose(position, quaternion, scale)
        const faceOffset = face === 'front' ? 0 : face === 'back' ? 3 : face === 'left' ? 5 : 7
        const pattern = (floor * 11 + column * 5 + seed + faceOffset) % 12

        if (pattern <= 1) matrices.off.push(matrix)
        else if (pattern <= 5) matrices.dim.push(matrix)
        else matrices.bright.push(matrix)
      }
    }
  }

  for (const segment of segments) {
    addFacade(segment, 'front')
    addFacade(segment, 'back')
    addFacade(segment, 'left')
    addFacade(segment, 'right')
  }

  return matrices
}

function WindowLayer({
  matrices,
  color,
  emissive,
  intensity,
}: {
  matrices: THREE.Matrix4[]
  color: string
  emissive: string
  intensity: number
}) {
  const meshRef = useRef<THREE.InstancedMesh>(null)

  useLayoutEffect(() => {
    const mesh = meshRef.current
    if (!mesh) return
    matrices.forEach((matrix, index) => mesh.setMatrixAt(index, matrix))
    mesh.instanceMatrix.needsUpdate = true
    mesh.computeBoundingSphere()
  }, [matrices])

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, matrices.length]}>
      <boxGeometry args={[0.25, 0.28, 0.035]} />
      <meshStandardMaterial
        color={color}
        emissive={emissive}
        emissiveIntensity={intensity}
        roughness={0.24}
        metalness={0.2}
        toneMapped={false}
      />
    </instancedMesh>
  )
}

export function BuildingWindows({ building, blackedOut }: BuildingWindowsProps) {
  const timeOfDay = useCityStore((state) => state.timeOfDay)
  const matrices = useMemo(() => createWindowMatrices(building), [building])
  const isNight = timeOfDay === 'night'

  let windowColor = '#b8e4ef'
  let emissiveColor = '#72d5eb'
  let dimColor = '#557680'
  let dimEmissive = '#2f7686'

  if (building.use === 'residential' || building.use === 'hotel') {
    windowColor = '#f5d49a'
    emissiveColor = '#f2ad52'
    dimColor = '#806b4e'
    dimEmissive = '#8f5d2b'
  } else if (building.use === 'hospital') {
    windowColor = '#d7f5ef'
    emissiveColor = '#7ee7d4'
    dimColor = '#63857e'
    dimEmissive = '#34796d'
  } else if (building.use === 'retail') {
    windowColor = '#d8e8ff'
    emissiveColor = '#8bb9ff'
    dimColor = '#66758b'
    dimEmissive = '#3d5f91'
  }

  if (blackedOut) {
    windowColor = '#071018'
    emissiveColor = '#000000'
    dimColor = '#071018'
    dimEmissive = '#000000'
  }

  return (
    <group>
      <WindowLayer
        matrices={matrices.bright}
        color={windowColor}
        emissive={emissiveColor}
        intensity={blackedOut ? 0 : isNight ? 2.8 : 0.26}
      />
      <WindowLayer
        matrices={matrices.dim}
        color={dimColor}
        emissive={dimEmissive}
        intensity={blackedOut ? 0 : isNight ? 0.85 : 0.1}
      />
      <WindowLayer
        matrices={matrices.off}
        color="#08121a"
        emissive="#000000"
        intensity={0}
      />
    </group>
  )
}
