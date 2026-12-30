import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { skyline } from '../../world/cityPlan'
import { cityUniforms, createFacadeMaterial } from '../../world/facadeMaterial'
import { createMassing } from '../../world/massing'
import { InstancedBoxes, type PlacedBox } from './InstancedBoxes'

const GROUND = 0.03
const crownColors = ['#ffcf8a', '#8fd8ff', '#ffe9c4', '#7fb6ff']

function build() {
  const volumes: PlacedBox[] = []
  const details: PlacedBox[] = []
  const crowns: PlacedBox[] = []
  const beacons: Array<[number, number, number]> = []
  skyline.forEach((building, index) => {
    const base = building.x > 90 ? 0.13 : GROUND
    const mass = createMassing(building.w, building.h, building.d, building.style, building.seed)
    const place = (box: PlacedBox): PlacedBox => ({ ...box, x: box.x + building.x, y: box.y + base, z: box.z + building.z })
    mass.volumes.forEach((box) => volumes.push({ ...place(box), color: building.color, seed: building.seed, busy: ((building.seed * 7) % 100) / 100 }))
    mass.details.forEach((box) => details.push({ ...place(box), color: '#a7a8a4' }))
    if (index % 3 !== 0) mass.crowns.forEach((box) => crowns.push({ ...place(box), color: crownColors[index % crownColors.length] }))
    mass.beacons.forEach(([x, y, z]) => beacons.push([x + building.x, y + base, z + building.z]))
  })
  return { volumes, details, crowns, beacons }
}

/** Every generated building in both cities, drawn in four draw calls. */
export function Skyline() {
  const city = useMemo(() => build(), [])
  const { material: facade } = useMemo(() => createFacadeMaterial(), [])
  const roof = useMemo(() => new THREE.MeshStandardMaterial({ roughness: 0.7, metalness: 0.25 }), [])
  const crown = useMemo(() => new THREE.MeshBasicMaterial({ transparent: true }), [])
  const beaconRef = useRef<THREE.InstancedMesh>(null)

  useEffect(() => {
    const mesh = beaconRef.current
    if (mesh) {
      const matrix = new THREE.Matrix4()
      city.beacons.forEach((point, index) => mesh.setMatrixAt(index, matrix.makeTranslation(...point)))
      mesh.instanceMatrix.needsUpdate = true
      mesh.computeBoundingSphere()
    }
    return () => { facade.dispose(); roof.dispose(); crown.dispose() }
  }, [city, crown, facade, roof])

  useFrame(({ clock }) => {
    const lights = cityUniforms.uLights.value
    crown.opacity = lights
    crown.color.setScalar(0.4 + lights * 1.5)
    crown.visible = lights > 0.02 && cityUniforms.uOutage.value < 0.5
    const beacon = beaconRef.current?.material as THREE.MeshBasicMaterial | undefined
    beacon?.color.setRGB(0.5 + lights * 4 * (0.35 + 0.65 * Math.max(0, Math.sin(clock.elapsedTime * 2.2))), 0.12, 0.1)
  })

  return (
    <group>
      <InstancedBoxes boxes={city.volumes} material={facade} facade castShadow />
      <InstancedBoxes boxes={city.details} material={roof} castShadow />
      <InstancedBoxes boxes={city.crowns} material={crown} />
      <instancedMesh ref={beaconRef} args={[undefined, undefined, city.beacons.length]}>
        <sphereGeometry args={[0.09, 8, 6]} />
        <meshBasicMaterial />
      </instancedMesh>
    </group>
  )
}
