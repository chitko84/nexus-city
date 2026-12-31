import { useEffect, useMemo, useRef, useState } from 'react'
import { useFrame, type ThreeEvent } from '@react-three/fiber'
import * as THREE from 'three'
import type { BuildingData } from '../../data/buildings'
import { useCityStore } from '../../store/useCityStore'
import type { FacadeStyle } from '../../world/cityPlan'
import { cityUniforms, createFacadeMaterial } from '../../world/facadeMaterial'
import { createMassing } from '../../world/massing'
import { InstancedBoxes, type PlacedBox } from '../world/InstancedBoxes'
import { BuildingEntrance } from './BuildingEntrance'
import { FireEffect } from './FireEffect'

const looks: Record<BuildingData['theme'], { style: FacadeStyle; color: string }> = {
  glass: { style: 0, color: '#7fb0c6' },
  steel: { style: 2, color: '#d8d5cb' },
  dark: { style: 3, color: '#5a6871' },
}
const warmLook: { style: FacadeStyle; color: string } = { style: 1, color: '#c08562' }

export function Building({ data }: { data: BuildingData }) {
  const { id, width, height, depth, theme, use, position } = data
  const [hovered, setHovered] = useState(false)
  const selected = useCityStore((state) => state.selectedBuildingId === id)
  const selectBuilding = useCityStore((state) => state.selectBuilding)
  const activeEvent = useCityStore((state) => state.activeEvent)
  const onFire = activeEvent === 'fire' && id === 'b2-1'
  const blackedOut = activeEvent === 'powerOutage' && position[0] < 0
  const landmark = id === 'b5-1'
  const ringRef = useRef<THREE.Mesh>(null)

  const { volumes, details, crowns, beacons } = useMemo(() => {
    const look = use === 'residential' || use === 'hotel' ? warmLook : looks[theme]
    const seed = Number(id.replace(/\D/g, '')) * 17 + 3
    const mass = createMassing(width, height, depth, landmark ? 0 : look.style, seed, landmark)
    const color = landmark ? '#8fc0d6' : look.color
    const place = (box: PlacedBox, tint: string): PlacedBox => ({ ...box, y: box.y, color: tint, seed, busy: 0.75 })
    return {
      volumes: mass.volumes.map((box) => place(box, color)),
      details: mass.details.map((box) => place(box, '#b4b5b1')),
      crowns: mass.crowns.map((box) => place(box, landmark ? '#9fe3ff' : '#ffd79a')),
      beacons: mass.beacons,
    }
  }, [depth, height, id, landmark, theme, use, width])

  const { material, uniforms } = useMemo(() => createFacadeMaterial(), [])
  const roof = useMemo(() => new THREE.MeshStandardMaterial({ roughness: 0.6, metalness: 0.35 }), [])
  const crown = useMemo(() => new THREE.MeshBasicMaterial({ transparent: true }), [])
  useEffect(() => () => { material.dispose(); roof.dispose(); crown.dispose() }, [crown, material, roof])
  useEffect(() => () => { document.body.style.cursor = 'auto' }, [])

  useFrame(({ clock }, delta) => {
    const pulse = 0.75 + Math.sin(clock.elapsedTime * 7) * 0.25
    // An emergency outranks selection, and selection outranks hover.
    uniforms.uTint.value.set(onFire ? '#ff4a1c' : selected ? '#ffb23e' : '#4cc9f0')
    const strength = onFire ? 0.55 * pulse : selected ? 0.42 : hovered ? 0.3 : 0
    uniforms.uTintAmount.value = THREE.MathUtils.lerp(uniforms.uTintAmount.value, strength, Math.min(1, delta * 9))
    uniforms.uDark.value = blackedOut ? 1 : 0
    const lights = cityUniforms.uLights.value
    crown.visible = lights > 0.02 && !blackedOut
    crown.opacity = lights
    crown.color.setScalar(0.4 + lights * (landmark ? 2.4 : 1.6))
    if (ringRef.current) ringRef.current.scale.setScalar(1 + Math.sin(clock.elapsedTime * 2.4) * 0.035)
  })

  const handleOver = (event: ThreeEvent<PointerEvent>) => {
    event.stopPropagation()
    setHovered(true)
    document.body.style.cursor = 'pointer'
  }
  const handleOut = () => {
    setHovered(false)
    document.body.style.cursor = 'auto'
  }
  const handleClick = (event: ThreeEvent<MouseEvent>) => {
    // Ignore the click that ends a camera drag.
    if (event.delta > 6) return
    event.stopPropagation()
    selectBuilding(id)
  }

  const ringSize = Math.hypot(width, depth) / 2
  // Setbacks and masts can leave the roof below the nominal height, so the fire sits on the top volume.
  const roofTop = Math.max(...volumes.map((box) => box.y + box.h / 2))
  return (
    <group position={position} onPointerOver={handleOver} onPointerOut={handleOut} onClick={handleClick}>
      <group position={[0, -height / 2, 0]}>
        <InstancedBoxes boxes={volumes} material={material} facade castShadow />
        <InstancedBoxes boxes={details} material={roof} castShadow />
        {crowns.length > 0 && <InstancedBoxes boxes={crowns} material={crown} />}
        {!blackedOut && beacons.map((point) => (
          <mesh key={point.join()} position={point}>
            <sphereGeometry args={[0.1, 10, 8]} />
            <meshBasicMaterial color={[4, 0.35, 0.3]} />
          </mesh>
        ))}
        {selected && (
          <mesh ref={ringRef} position={[0, 0.12, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[ringSize + 0.16, ringSize + 0.26, 64]} />
            <meshBasicMaterial color={[2.4, 1.5, 0.4]} transparent opacity={0.9} depthWrite={false} />
          </mesh>
        )}
      </group>

      <BuildingEntrance building={data} blackedOut={blackedOut} />

      {use === 'hospital' && !blackedOut && (
        <group position={[0, height * 0.26, depth / 2 + 0.05]}>
          <mesh><boxGeometry args={[0.9, 0.9, 0.05]} /><meshStandardMaterial color="#f4f6f6" roughness={0.4} /></mesh>
          {[[0.18, 0.64], [0.64, 0.18]].map(([w, h]) => (
            <mesh key={w} position={[0, 0, 0.03]}>
              <boxGeometry args={[w, h, 0.04]} />
              <meshStandardMaterial color="#e5383b" emissive="#e5383b" emissiveIntensity={1.1} />
            </mesh>
          ))}
        </group>
      )}

      {onFire && <FireEffect y={roofTop - height / 2 - 0.15} spread={Math.min(width, depth) * 0.32} />}
    </group>
  )
}
