import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { mergeGeometries, mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { useCityStore } from '../../store/useCityStore'
import { alongRoads, createRandom, isFree, parks } from '../../world/cityPlan'
import { shoreDistance, terrainHeightAt, valueNoise } from '../../world/terrain'

interface TreeSpot { x: number; y: number; z: number; scale: number; tone: number }

function plant() {
  const random = createRandom(9091)
  const broadleaf: TreeSpot[] = []
  const conifers: TreeSpot[] = []
  const add = (list: TreeSpot[], x: number, y: number, z: number, scale: number) => list.push({ x, y, z, scale, tone: random() })

  alongRoads(4.6, 0.42, false).forEach((spot, index) => {
    if (index % 2 === 0) return
    const shift = 2.3
    const alongX = Math.abs(Math.sin(spot.rotation)) < 0.5
    const x = spot.x + (alongX ? shift : 0)
    const z = spot.z + (alongX ? 0 : shift)
    if (isFree({ x, z, w: 0.5, d: 0.5 }, 0.05)) add(broadleaf, x, x > 90 ? 0.13 : 0, z, 0.62 + random() * 0.3)
  })
  // The hand-planted avenue trees in the central blocks.
  for (const a of [-14, -10, 10, 14]) for (const b of [-5.95, 5.95]) {
    add(broadleaf, a, 0, b, 0.62 + random() * 0.25)
    add(broadleaf, b, 0, a, 0.62 + random() * 0.25)
  }
  for (const a of [0, 2]) for (const b of [-4.05, 4.05]) {
    add(broadleaf, a, 0, b, 0.55)
    add(broadleaf, b, 0, a, 0.55)
  }
  parks.forEach((park) => {
    const amount = Math.floor((park.w * park.d) / 4.4)
    for (let i = 0; i < amount; i += 1) {
      const x = park.x + (random() - 0.5) * (park.w - 0.8)
      const z = park.z + (random() - 0.5) * (park.d - 0.8)
      if (isFree({ x, z, w: 0.6, d: 0.6 }, 0.1)) add(broadleaf, x, x > 90 ? 0.13 : 0.03, z, 0.7 + random() * 0.65)
    }
  })
  // Woodland around the city and up the mountain slopes.
  for (let i = 0; i < 9000 && conifers.length < 2600; i += 1) {
    const x = -64 - random() ** 1.7 * 190 + (random() > 0.5 ? random() * 175 : 0)
    const z = random() > 0.5 ? 74 - random() * 260 : -58 - random() ** 1.7 * 190
    if (x > -66 && x < 60 && z > -61 && z < 58) continue
    if (shoreDistance(x, z) < 2.5) continue
    const y = terrainHeightAt(x, z)
    if (y > 29 || valueNoise(x * 0.05 + 40, z * 0.05) < 0.36) continue
    add(conifers, x, y - 0.1, z, 0.9 + random() * 1.1)
  }
  return { broadleaf, conifers }
}

function lumpyCrown() {
  const lobes: Array<[number, number, number, number]> = [[0, 1.15, 0, 0.55], [0.3, 0.95, 0.12, 0.38], [-0.26, 1, -0.18, 0.4], [0.02, 0.9, 0.32, 0.34], [-0.06, 1.5, 0.04, 0.36]]
  return mergeGeometries(lobes.map(([x, y, z, r]) => {
    const lobe = new THREE.IcosahedronGeometry(r, 1)
    lobe.deleteAttribute('uv')
    lobe.deleteAttribute('normal')
    const smooth = mergeVertices(lobe)
    smooth.computeVertexNormals()
    return smooth.translate(x, y, z)
  }))
}

function coniferCrown() {
  return mergeGeometries([[0.62, 1.1, 0.75], [0.48, 1, 1.35], [0.32, 0.9, 1.9]].map(([r, h, y]) => new THREE.ConeGeometry(r, h, 7).translate(0, y, 0)))
}

const leafTones = ['#5f8a3a', '#79993f', '#4a7a3c'].map((c) => new THREE.Color(c))
const pineTones = ['#2f5638', '#446b3c'].map((c) => new THREE.Color(c))

function fill(mesh: THREE.InstancedMesh | null, spots: TreeSpot[], tones?: THREE.Color[]) {
  if (!mesh) return
  const matrix = new THREE.Matrix4()
  const turn = new THREE.Quaternion()
  const color = new THREE.Color()
  spots.forEach((spot, index) => {
    turn.setFromAxisAngle(THREE.Object3D.DEFAULT_UP, spot.tone * 20)
    mesh.setMatrixAt(index, matrix.compose(new THREE.Vector3(spot.x, spot.y, spot.z), turn, new THREE.Vector3(spot.scale, spot.scale * (0.9 + spot.tone * 0.35), spot.scale)))
    if (tones) mesh.setColorAt(index, color.copy(tones[0]).lerp(tones[1 + (index % (tones.length - 1))], spot.tone))
  })
  mesh.instanceMatrix.needsUpdate = true
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
  mesh.computeBoundingSphere()
}

export function Trees() {
  const weatherMode = useCityStore((state) => state.weatherMode)
  const { broadleaf, conifers } = useMemo(() => plant(), [])
  const [crown, pine, trunk] = useMemo(() => [lumpyCrown(), coniferCrown(), new THREE.CylinderGeometry(0.05, 0.08, 0.8, 5).translate(0, 0.4, 0)], [])
  const crownRef = useRef<THREE.InstancedMesh>(null)
  const trunkRef = useRef<THREE.InstancedMesh>(null)
  const pineRef = useRef<THREE.InstancedMesh>(null)

  useLayoutEffect(() => {
    fill(crownRef.current, broadleaf, leafTones)
    fill(trunkRef.current, broadleaf)
    fill(pineRef.current, conifers, pineTones)
  }, [broadleaf, conifers])
  useEffect(() => () => { crown.dispose(); pine.dispose(); trunk.dispose() }, [crown, pine, trunk])

  const wash = weatherMode === 'rain' ? '#b5bdb6' : '#ffffff'
  return (
    <group>
      <instancedMesh ref={crownRef} args={[crown, undefined, broadleaf.length]} castShadow receiveShadow>
        <meshStandardMaterial color={wash} roughness={0.95} envMapIntensity={0.5} />
      </instancedMesh>
      <instancedMesh ref={trunkRef} args={[trunk, undefined, broadleaf.length]}><meshStandardMaterial color="#6a5240" roughness={0.95} /></instancedMesh>
      <instancedMesh ref={pineRef} args={[pine, undefined, conifers.length]}>
        <meshStandardMaterial color={wash} roughness={1} envMapIntensity={0.45} />
      </instancedMesh>
    </group>
  )
}
