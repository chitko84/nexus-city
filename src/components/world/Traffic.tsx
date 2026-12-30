import { useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useCityStore } from '../../store/useCityStore'
import { roads } from '../../world/cityPlan'
import { cityUniforms } from '../../world/facadeMaterial'
import { fleet as cars } from '../../world/fleet'
import { createGlowTexture } from '../../world/glow'

export function Traffic() {
  const bodyRef = useRef<THREE.InstancedMesh>(null)
  const cabinRef = useRef<THREE.InstancedMesh>(null)
  const headRef = useRef<THREE.InstancedMesh>(null)
  const tailRef = useRef<THREE.InstancedMesh>(null)
  const beamRef = useRef<THREE.InstancedMesh>(null)
  const distance = useRef(0)
  const dummy = useMemo(() => new THREE.Object3D(), [])
  const glow = useMemo(() => createGlowTexture(), [])
  const beamPlane = useMemo(() => new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), [])

  useLayoutEffect(() => {
    const body = bodyRef.current
    if (!body) return
    const color = new THREE.Color()
    cars.forEach((car, index) => body.setColorAt(index, color.set(car.color)))
    if (body.instanceColor) body.instanceColor.needsUpdate = true
  }, [])

  useFrame((_, delta) => {
    const meshes = [bodyRef.current, cabinRef.current, headRef.current, tailRef.current, beamRef.current]
    const [body, cabin, head, tail, beam] = meshes
    if (!body || !cabin || !head || !tail || !beam) return
    const { isSimulationRunning, simulationSpeed } = useCityStore.getState()
    if (isSimulationRunning) distance.current += Math.min(delta, 0.1) * Math.min(simulationSpeed, 5)
    const lights = cityUniforms.uLights.value

    cars.forEach((car, index) => {
      const road = roads[car.road]
      const horizontal = road.w > road.d
      const length = Math.max(road.w, road.d)
      const travelled = (car.offset + distance.current * car.speed) % length
      const along = car.direction * (travelled - length / 2)
      const across = car.lane * (horizontal ? car.direction : -car.direction)
      const x = road.x + (horizontal ? along : across)
      const z = road.z + (horizontal ? across : along)
      const ground = 0.06 + (road.x > 90 ? 0.14 : 0)
      const [w, h, l] = car.size
      const edge = Math.min(1, Math.min(travelled, length - travelled) / 1.2)
      const forwardX = horizontal ? car.direction : 0
      const forwardZ = horizontal ? 0 : car.direction
      const put = (mesh: THREE.InstancedMesh, ahead: number, y: number, sx: number, sy: number, sz: number) => {
        dummy.position.set(x + forwardX * ahead, ground + y, z + forwardZ * ahead)
        dummy.scale.set(Math.max(0.001, sx * edge), Math.max(0.001, sy * edge), Math.max(0.001, sz * edge))
        dummy.updateMatrix()
        mesh.setMatrixAt(index, dummy.matrix)
      }
      dummy.rotation.set(0, Math.atan2(forwardX, forwardZ), 0)
      const tall = h > 0.3
      put(body, 0, h / 2 + 0.05, w, h, l)
      if (tall) put(cabin, l * 0.02, h * 0.72, w * 1.02, h * 0.3, l * 0.92)
      else put(cabin, -l * 0.06, h + 0.1, w * 0.84, 0.13, l * 0.5)
      put(head, l / 2, 0.13, w * 0.86, 0.05, 0.03)
      put(tail, -l / 2, 0.13, w * 0.86, 0.045, 0.03)
      put(beam, l / 2 + 0.75, 0.03, 0.9, 1, 1.9)
    })
    for (const mesh of meshes) if (mesh) mesh.instanceMatrix.needsUpdate = true

    ;(head.material as THREE.MeshBasicMaterial).color.setRGB(0.8 + lights * 5, 0.8 + lights * 4.4, 0.75 + lights * 3.4)
    ;(tail.material as THREE.MeshBasicMaterial).color.setRGB(0.35 + lights * 4, 0.03 + lights * 0.12, 0.03 + lights * 0.08)
    beam.visible = lights > 0.05
    ;(beam.material as THREE.MeshBasicMaterial).opacity = lights * 0.35
  })

  const args: [undefined, undefined, number] = [undefined, undefined, cars.length]
  return (
    <group>
      <instancedMesh ref={bodyRef} args={args} castShadow frustumCulled={false}><boxGeometry /><meshStandardMaterial roughness={0.28} metalness={0.45} /></instancedMesh>
      <instancedMesh ref={cabinRef} args={args} frustumCulled={false}><boxGeometry /><meshStandardMaterial color="#10181f" roughness={0.08} metalness={0.7} /></instancedMesh>
      <instancedMesh ref={headRef} args={args} frustumCulled={false}><boxGeometry /><meshBasicMaterial /></instancedMesh>
      <instancedMesh ref={tailRef} args={args} frustumCulled={false}><boxGeometry /><meshBasicMaterial /></instancedMesh>
      <instancedMesh ref={beamRef} args={[beamPlane, undefined, cars.length]} frustumCulled={false} renderOrder={3}>
        <meshBasicMaterial map={glow} color="#ffe2b0" transparent blending={THREE.AdditiveBlending} depthWrite={false} fog={false} polygonOffset polygonOffsetFactor={-9} polygonOffsetUnits={-18} />
      </instancedMesh>
    </group>
  )
}
