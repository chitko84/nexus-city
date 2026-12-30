import { useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useCityStore } from '../../store/useCityStore'

const benches: Array<[number, number, number]> = [
  [-34, 0.28, -15], [-36, 0.28, -13], [-17, 0.28, -23], [-15, 0.28, -22],
  [11, 0.28, 24], [14, 0.28, 24], [34, 0.28, 13], [35, 0.28, 16],
  [38, 0.32, -18], [38, 0.32, -10], [38, 0.32, 10], [38, 0.32, 18],
  [16, 0.28, -17], [20, 0.28, -17], [-20, 0.28, 15], [-16, 0.28, 15],
]

const planters: Array<[number, number, number]> = [
  [-32, 0.25, 2], [-32, 0.25, 7], [-31, 0.25, 12], [-22, 0.25, -18],
  [-12, 0.25, -31], [-6, 0.25, -31], [8, 0.25, -31], [20, 0.25, -19],
  [23, 0.25, -14], [31, 0.25, -12], [37.5, 0.25, -5], [37.5, 0.25, 5],
  [37.5, 0.25, 15], [37.5, 0.25, 25], [9, 0.25, 22], [15, 0.25, 22],
]

const bollards: Array<[number, number, number]> = Array.from({ length: 20 }, (_, index) => [
  36.3,
  0.3,
  -26 + index * 2.7,
])

const bins: Array<[number, number, number]> = [
  [-33, 0.35, -14], [-16, 0.35, -22], [12, 0.35, 23], [34, 0.35, 15],
  [37.8, 0.35, -17], [37.8, 0.35, -7], [37.8, 0.35, 9], [37.8, 0.35, 19],
  [-18, 0.35, 15], [19, 0.35, -17],
]

const parkedCars = [
  { position: [-8, 0.32, -31] as [number, number, number], rotation: 0, color: '#d46f5d' },
  { position: [-4, 0.32, -31] as [number, number, number], rotation: 0, color: '#6f9fba' },
  { position: [5, 0.32, -31] as [number, number, number], rotation: 0, color: '#e2b85f' },
  { position: [9, 0.32, -31] as [number, number, number], rotation: 0, color: '#7da68b' },
  { position: [-31, 0.32, -8] as [number, number, number], rotation: Math.PI / 2, color: '#a87b6c' },
  { position: [-31, 0.32, -2] as [number, number, number], rotation: Math.PI / 2, color: '#7694ad' },
  { position: [29, 0.32, -14] as [number, number, number], rotation: Math.PI / 2, color: '#d9d2bf' },
  { position: [29, 0.32, -9] as [number, number, number], rotation: Math.PI / 2, color: '#c56e5d' },
  { position: [-9, 0.32, 23] as [number, number, number], rotation: 0, color: '#6e9f96' },
  { position: [-5, 0.32, 23] as [number, number, number], rotation: 0, color: '#d5a853' },
]

const signPositions: Array<[number, number, number, number]> = [
  [-31, 0, -5, 0], [-25, 0, 13, Math.PI / 2], [-6, 0, -20, 0], [19, 0, 17, Math.PI / 2],
  [31, 0, 17, Math.PI / 2], [36.5, 0, -20, 0], [36.5, 0, 20, 0], [-12, 0, 24, 0],
]

const crossingCenters: Array<{ position: [number, number]; axis: 'x' | 'z' }> = [
  { position: [-5, -6.1], axis: 'z' }, { position: [5, -6.1], axis: 'z' },
  { position: [-5, 6.1], axis: 'z' }, { position: [5, 6.1], axis: 'z' },
  { position: [-25, -5], axis: 'z' }, { position: [20, 18], axis: 'x' },
  { position: [32, 18], axis: 'x' }, { position: [-5, -20], axis: 'x' },
  { position: [5, -20], axis: 'x' },
]

function compose(position: THREE.Vector3, scale: THREE.Vector3, rotationY = 0) {
  return new THREE.Matrix4().compose(
    position,
    new THREE.Quaternion().setFromAxisAngle(THREE.Object3D.DEFAULT_UP, rotationY),
    scale,
  )
}

export function DioramaDetails() {
  const timeOfDay = useCityStore((state) => state.timeOfDay)
  const weatherMode = useCityStore((state) => state.weatherMode)
  const activeEvent = useCityStore((state) => state.activeEvent)
  const seatRef = useRef<THREE.InstancedMesh>(null)
  const backRef = useRef<THREE.InstancedMesh>(null)
  const planterRef = useRef<THREE.InstancedMesh>(null)
  const shrubRef = useRef<THREE.InstancedMesh>(null)
  const bollardRef = useRef<THREE.InstancedMesh>(null)
  const binRef = useRef<THREE.InstancedMesh>(null)
  const carRef = useRef<THREE.InstancedMesh>(null)
  const cabinRef = useRef<THREE.InstancedMesh>(null)
  const signPostRef = useRef<THREE.InstancedMesh>(null)
  const signPlateRef = useRef<THREE.InstancedMesh>(null)
  const crossingRef = useRef<THREE.InstancedMesh>(null)
  const isNight = timeOfDay === 'night'
  const lightsOn = isNight && activeEvent !== 'powerOutage'

  const matrices = useMemo(() => {
    const seat = benches.map(([x, y, z]) => compose(new THREE.Vector3(x, y, z), new THREE.Vector3(1.25, 0.12, 0.42)))
    const back = benches.map(([x, y, z]) => compose(new THREE.Vector3(x, y + 0.42, z - 0.16), new THREE.Vector3(1.25, 0.65, 0.1)))
    const planter = planters.map(([x, y, z]) => compose(new THREE.Vector3(x, y, z), new THREE.Vector3(0.72, 0.42, 0.72)))
    const shrub = planters.map(([x, y, z]) => compose(new THREE.Vector3(x, y + 0.48, z), new THREE.Vector3(0.55, 0.72, 0.55)))
    const bollard = bollards.map(([x, y, z]) => compose(new THREE.Vector3(x, y, z), new THREE.Vector3(0.08, 0.48, 0.08)))
    const bin = bins.map(([x, y, z]) => compose(new THREE.Vector3(x, y, z), new THREE.Vector3(0.38, 0.62, 0.38)))
    const cars = parkedCars.map((car) => compose(new THREE.Vector3(...car.position), new THREE.Vector3(0.7, 0.34, 1.25), car.rotation))
    const cabins = parkedCars.map((car) => compose(new THREE.Vector3(car.position[0], car.position[1] + 0.26, car.position[2]), new THREE.Vector3(0.52, 0.3, 0.58), car.rotation))
    const signPosts = signPositions.map(([x, , z]) => compose(new THREE.Vector3(x, 0.9, z), new THREE.Vector3(0.06, 1.8, 0.06)))
    const signPlates = signPositions.map(([x, , z, rotation]) => compose(new THREE.Vector3(x, 1.72, z), new THREE.Vector3(0.85, 0.42, 0.08), rotation))
    const crossings = crossingCenters.flatMap(({ position: [x, z], axis }) =>
      Array.from({ length: 5 }, (_, index) => {
        const offset = (index - 2) * 0.27
        return axis === 'z'
          ? compose(new THREE.Vector3(x, 0.155, z + offset), new THREE.Vector3(1.15, 0.018, 0.14))
          : compose(new THREE.Vector3(x + offset, 0.155, z), new THREE.Vector3(0.14, 0.018, 1.15))
      }),
    )
    const directionArrows = [
      [-25, -10, 0], [-25, 3, Math.PI], [20, 8, 0], [32, -2, Math.PI],
      [-10, -20, Math.PI / 2], [10, -20, -Math.PI / 2],
    ].flatMap(([x, z, rotation]) => [
      compose(new THREE.Vector3(x - Math.sin(rotation) * 0.18, 0.156, z - Math.cos(rotation) * 0.18), new THREE.Vector3(0.11, 0.018, 0.72), rotation - 0.45),
      compose(new THREE.Vector3(x + Math.sin(rotation) * 0.18, 0.156, z + Math.cos(rotation) * 0.18), new THREE.Vector3(0.11, 0.018, 0.72), rotation + 0.45),
    ])
    const parkingLines = [-10, -6, -2, 4, 8, 12].flatMap((x) => [
      compose(new THREE.Vector3(x, 0.156, -30.2), new THREE.Vector3(0.055, 0.018, 1.4)),
      compose(new THREE.Vector3(x + 1.55, 0.156, -30.2), new THREE.Vector3(0.055, 0.018, 1.4)),
    ])
    crossings.push(...directionArrows, ...parkingLines)
    return { seat, back, planter, shrub, bollard, bin, cars, cabins, signPosts, signPlates, crossings }
  }, [])

  useLayoutEffect(() => {
    const groups: Array<[THREE.InstancedMesh | null, THREE.Matrix4[]]> = [
      [seatRef.current, matrices.seat], [backRef.current, matrices.back],
      [planterRef.current, matrices.planter], [shrubRef.current, matrices.shrub],
      [bollardRef.current, matrices.bollard], [binRef.current, matrices.bin],
      [carRef.current, matrices.cars], [cabinRef.current, matrices.cabins],
      [signPostRef.current, matrices.signPosts], [signPlateRef.current, matrices.signPlates],
      [crossingRef.current, matrices.crossings],
    ]
    groups.forEach(([mesh, meshMatrices]) => {
      if (!mesh) return
      meshMatrices.forEach((matrix, index) => mesh.setMatrixAt(index, matrix))
      mesh.instanceMatrix.needsUpdate = true
      mesh.computeBoundingSphere()
    })
    const cars = carRef.current
    if (cars) {
      parkedCars.forEach((car, index) => cars.setColorAt(index, new THREE.Color(car.color)))
      if (cars.instanceColor) cars.instanceColor.needsUpdate = true
    }
  }, [matrices])

  const concrete = isNight ? '#3d4a50' : weatherMode === 'rain' ? '#777d77' : '#b9b1a0'
  const glass = isNight ? '#102a35' : weatherMode === 'rain' ? '#5f858b' : '#91bdc4'

  return (
    <group>
      <instancedMesh ref={seatRef} args={[undefined, undefined, benches.length]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color={isNight ? '#3d4e55' : '#9a7654'} roughness={0.7} metalness={0.25} />
      </instancedMesh>
      <instancedMesh ref={backRef} args={[undefined, undefined, benches.length]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color={isNight ? '#34454d' : '#8b694b'} roughness={0.72} metalness={0.22} />
      </instancedMesh>
      <instancedMesh ref={planterRef} args={[undefined, undefined, planters.length]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color={concrete} roughness={0.82} metalness={0.08} />
      </instancedMesh>
      <instancedMesh ref={shrubRef} args={[undefined, undefined, planters.length]}>
        <dodecahedronGeometry args={[0.7, 0]} />
        <meshStandardMaterial color={isNight ? '#153326' : '#4f8c5d'} roughness={1} flatShading />
      </instancedMesh>
      <instancedMesh ref={bollardRef} args={[undefined, undefined, bollards.length]}>
        <cylinderGeometry args={[1, 1, 1, 7]} />
        <meshStandardMaterial color={isNight ? '#50616a' : '#e0d8c8'} emissive="#55c9da" emissiveIntensity={lightsOn ? 0.35 : 0} roughness={0.42} metalness={0.6} />
      </instancedMesh>
      <instancedMesh ref={binRef} args={[undefined, undefined, bins.length]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color={isNight ? '#34464d' : '#6e817d'} roughness={0.68} metalness={0.38} />
      </instancedMesh>
      <instancedMesh ref={carRef} args={[undefined, undefined, parkedCars.length]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial vertexColors roughness={0.44} metalness={0.34} />
      </instancedMesh>
      <instancedMesh ref={cabinRef} args={[undefined, undefined, parkedCars.length]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color={isNight ? '#0c1a22' : '#8fb2ba'} roughness={0.2} metalness={0.52} />
      </instancedMesh>
      <instancedMesh ref={signPostRef} args={[undefined, undefined, signPositions.length]}>
        <cylinderGeometry args={[1, 1, 1, 6]} />
        <meshStandardMaterial color={isNight ? '#53646d' : '#d2d1c8'} metalness={0.68} roughness={0.42} />
      </instancedMesh>
      <instancedMesh ref={signPlateRef} args={[undefined, undefined, signPositions.length]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color={isNight ? '#1b5263' : '#5d9bad'} emissive="#2e8ba1" emissiveIntensity={lightsOn ? 0.8 : 0.05} roughness={0.42} metalness={0.4} />
      </instancedMesh>
      <instancedMesh ref={crossingRef} args={[undefined, undefined, matrices.crossings.length]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshBasicMaterial color={isNight ? '#aab3b6' : '#f1eadb'} transparent opacity={isNight ? 0.68 : 0.92} />
      </instancedMesh>

      {[
        [-23, 0.2, -3.5, 0], [19, 0.2, -18.5, Math.PI / 2], [31, 0.2, 10, Math.PI / 2],
      ].map(([x, y, z, rotation]) => (
        <group key={`${x}-${z}`} position={[x, y, z]} rotation={[0, rotation, 0]}>
          <mesh position={[0, 1.35, 0]}>
            <boxGeometry args={[2.8, 0.14, 1.15]} />
            <meshStandardMaterial color={isNight ? '#37525e' : '#89b7bd'} transparent opacity={0.78} roughness={0.24} metalness={0.52} />
          </mesh>
          {[-1.25, 1.25].map((support) => (
            <mesh key={support} position={[support, 0.65, 0]}>
              <boxGeometry args={[0.07, 1.3, 0.07]} />
              <meshStandardMaterial color={isNight ? '#596970' : '#dad6c9'} metalness={0.66} roughness={0.42} />
            </mesh>
          ))}
          <mesh position={[0, 0.45, 0.35]}>
            <boxGeometry args={[2.1, 0.1, 0.42]} />
            <meshStandardMaterial color={isNight ? '#405058' : '#a7805a'} roughness={0.7} metalness={0.25} />
          </mesh>
        </group>
      ))}

      {/* Playground */}
      <group position={[-35, 0.18, -15]}>
        <mesh position={[0, 0.03, 0]}>
          <cylinderGeometry args={[2.2, 2.2, 0.08, 18]} />
          <meshStandardMaterial color={isNight ? '#26342e' : '#d8c58e'} roughness={0.9} />
        </mesh>
        <mesh position={[-0.6, 0.85, 0]} rotation={[0, 0, -0.42]}>
          <boxGeometry args={[0.55, 1.8, 0.75]} />
          <meshStandardMaterial color="#d66f5b" roughness={0.58} />
        </mesh>
        <mesh position={[0.85, 0.8, 0]}>
          <torusGeometry args={[0.75, 0.08, 6, 16, Math.PI]} />
          <meshStandardMaterial color="#e1b65b" roughness={0.52} />
        </mesh>
      </group>

      {/* Compact kiosks and billboards */}
      {[[37.6, -12], [37.6, 12], [-10, -31]].map(([x, z], index) => (
        <group key={`${x}-${z}`} position={[x, 0.15, z]}>
          <mesh position={[0, 0.72, 0]}>
            <boxGeometry args={[1.35, 1.4, 1.15]} />
            <meshStandardMaterial color={['#d8916c', '#77a8a1', '#d3b261'][index]} roughness={0.58} />
          </mesh>
          <mesh position={[0, 1.48, 0]}>
            <boxGeometry args={[1.65, 0.14, 1.42]} />
            <meshStandardMaterial color={isNight ? '#3b4b52' : '#f0e7d5'} roughness={0.52} />
          </mesh>
          <mesh position={[0, 0.78, 0.59]}>
            <boxGeometry args={[0.88, 0.48, 0.04]} />
            <meshStandardMaterial color={glass} emissive="#438d9c" emissiveIntensity={lightsOn ? 0.6 : 0.04} />
          </mesh>
        </group>
      ))}
    </group>
  )
}
