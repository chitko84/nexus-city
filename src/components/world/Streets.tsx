import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useCityStore } from '../../store/useCityStore'
import { alongRoads, districtSlabs, parks, roads, type Rect } from '../../world/cityPlan'
import { cityUniforms } from '../../world/facadeMaterial'
import { createGlowTexture } from '../../world/glow'

const flat = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -Math.PI / 2)
const surfaceLevel = (x: number) => (x > 90 ? 0.14 : 0)

function setFlatMatrices(mesh: THREE.InstancedMesh | null, rects: Rect[], y: number, grow = 0) {
  if (!mesh) return
  const matrix = new THREE.Matrix4()
  rects.forEach((rect, index) => mesh.setMatrixAt(index, matrix.compose(
    new THREE.Vector3(rect.x, y + surfaceLevel(rect.x), rect.z), flat, new THREE.Vector3(rect.w + grow, rect.d + grow, 1),
  )))
  mesh.instanceMatrix.needsUpdate = true
  mesh.computeBoundingSphere()
}

function createRoadMaterial() {
  const material = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.92, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 })
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, cityUniforms)
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>
        attribute vec3 aRoad;
        varying vec3 vRoad;
        varying vec2 vRoadUv;
        varying vec2 vRoadWorld;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vRoad = aRoad;
        vRoadUv = aRoad.x > aRoad.y ? vec2(position.x * aRoad.x, position.y * aRoad.y) : vec2(position.y * aRoad.y, position.x * aRoad.x);
        vRoadWorld = (modelMatrix * instanceMatrix * vec4(position, 1.0)).xz;`)
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>
        varying vec3 vRoad;
        varying vec2 vRoadUv;
        varying vec2 vRoadWorld;
        uniform float uWet, uLights;
        float puddle = 0.0;
        float roadHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float roadNoise(vec2 p) {
          vec2 i = floor(p), f = fract(p);
          f = f * f * (3.0 - 2.0 * f);
          return mix(mix(roadHash(i), roadHash(i + vec2(1, 0)), f.x), mix(roadHash(i + vec2(0, 1)), roadHash(i + vec2(1, 1)), f.x), f.y);
        }
        float line(float value, float centre, float halfWidth) {
          float aa = fwidth(value);
          return (1.0 - smoothstep(halfWidth, halfWidth + aa, abs(value - centre))) * min(1.0, halfWidth * 2.0 / max(aa, 0.0001));
        }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        float halfRoad = min(vRoad.x, vRoad.y) * 0.5;
        float wear = roadNoise(vRoadWorld * 0.8) * 0.6 + roadNoise(vRoadWorld * 5.0) * 0.4;
        vec3 asphalt = mix(vec3(0.075, 0.082, 0.09), vec3(0.13, 0.135, 0.14), wear);
        float dash = step(0.45, fract(vRoadUv.x / 1.6));
        float paint = line(abs(vRoadUv.y), halfRoad - 0.09, 0.018);
        if (vRoad.z > 3.0) {
          asphalt = mix(asphalt, vec3(0.75, 0.52, 0.16), line(abs(vRoadUv.y), 0.05, 0.014) * 0.85);
          paint += line(abs(vRoadUv.y), halfRoad * 0.5, 0.018) * dash;
        } else {
          paint += line(vRoadUv.y, 0.0, 0.02) * dash;
        }
        diffuseColor.rgb = mix(asphalt, vec3(0.62), clamp(paint, 0.0, 1.0) * 0.8);
        diffuseColor.rgb *= 1.0 - uWet * 0.5;
        puddle = uWet * smoothstep(0.42, 0.66, roadNoise(vRoadWorld * 0.55 + 4.0));`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        roughnessFactor = mix(roughnessFactor, mix(0.34, 0.05, puddle), uWet);`)
  }
  return material
}

function junctions() {
  const patches: Rect[] = []
  const stripes: Rect[] = []
  roads.forEach((a) => {
    if (a.w < a.d) return
    roads.forEach((b) => {
      if (b.w > b.d) return
      if (Math.abs(b.x - a.x) > a.w / 2 || Math.abs(b.z - a.z) > b.d / 2) return
      patches.push({ x: b.x, z: a.z, w: b.w, d: a.d })
      for (const side of [-1, 1]) {
        for (let t = -a.d / 2 + 0.2; t < a.d / 2 - 0.1; t += 0.26) stripes.push({ x: b.x + side * (b.w / 2 + 0.36), z: a.z + t, w: 0.42, d: 0.13 })
        for (let t = -b.w / 2 + 0.2; t < b.w / 2 - 0.1; t += 0.26) stripes.push({ x: b.x + t, z: a.z + side * (a.d / 2 + 0.36), w: 0.13, d: 0.42 })
      }
    })
  })
  const onRoad = stripes.filter((s) => roads.some((r) => Math.abs(s.x - r.x) < r.w / 2 && Math.abs(s.z - r.z) < r.d / 2))
  return { patches, stripes: onRoad }
}

export function Streets() {
  const weatherMode = useCityStore((state) => state.weatherMode)
  const slabRef = useRef<THREE.InstancedMesh>(null)
  const walkRef = useRef<THREE.InstancedMesh>(null)
  const roadRef = useRef<THREE.InstancedMesh>(null)
  const patchRef = useRef<THREE.InstancedMesh>(null)
  const stripeRef = useRef<THREE.InstancedMesh>(null)
  const parkRef = useRef<THREE.InstancedMesh>(null)
  const { patches, stripes } = useMemo(() => junctions(), [])
  const roadMaterial = useMemo(() => createRoadMaterial(), [])
  const roadGeometry = useMemo(() => {
    const plane = new THREE.PlaneGeometry(1, 1)
    plane.setAttribute('aRoad', new THREE.InstancedBufferAttribute(new Float32Array(roads.flatMap((r) => [r.w, r.d, r.lanes])), 3))
    return plane
  }, [])

  useLayoutEffect(() => {
    setFlatMatrices(slabRef.current, districtSlabs, 0)
    setFlatMatrices(parkRef.current, parks, 0.045)
    setFlatMatrices(walkRef.current, roads, 0.02, 0.9)
    setFlatMatrices(roadRef.current, roads, 0.04)
    setFlatMatrices(patchRef.current, patches, 0.055)
    setFlatMatrices(stripeRef.current, stripes, 0.062)
  }, [patches, roadGeometry, stripes])
  useEffect(() => () => roadMaterial.dispose(), [roadMaterial])

  const wet = weatherMode === 'rain'
  return (
    <group>
      <instancedMesh ref={slabRef} args={[undefined, undefined, districtSlabs.length]} receiveShadow>
        <planeGeometry /><meshStandardMaterial color={wet ? '#76797a' : '#a19f97'} roughness={wet ? 0.45 : 0.94} polygonOffset polygonOffsetFactor={-1} polygonOffsetUnits={-2} />
      </instancedMesh>
      <instancedMesh ref={parkRef} args={[undefined, undefined, parks.length]} receiveShadow>
        <planeGeometry /><meshStandardMaterial color="#64893f" roughness={1} envMapIntensity={0.5} polygonOffset polygonOffsetFactor={-3} polygonOffsetUnits={-6} />
      </instancedMesh>
      <instancedMesh ref={walkRef} args={[undefined, undefined, roads.length]} receiveShadow>
        <planeGeometry /><meshStandardMaterial color={wet ? '#85898a' : '#bdb9ae'} roughness={wet ? 0.4 : 0.92} polygonOffset polygonOffsetFactor={-2} polygonOffsetUnits={-4} />
      </instancedMesh>
      <instancedMesh ref={roadRef} args={[roadGeometry, roadMaterial, roads.length]} receiveShadow />
      <instancedMesh ref={patchRef} args={[undefined, undefined, patches.length]} receiveShadow>
        <planeGeometry /><meshStandardMaterial color={wet ? '#2b2e31' : '#5b5e61'} roughness={wet ? 0.22 : 0.92} polygonOffset polygonOffsetFactor={-5} polygonOffsetUnits={-10} />
      </instancedMesh>
      <instancedMesh ref={stripeRef} args={[undefined, undefined, stripes.length]} receiveShadow>
        <planeGeometry /><meshStandardMaterial color="#d6d6d0" roughness={0.85} polygonOffset polygonOffsetFactor={-6} polygonOffsetUnits={-12} />
      </instancedMesh>
      <StreetLamps />
    </group>
  )
}

const LAMP_HEIGHT = 1.7

function StreetLamps() {
  const lamps = useMemo(() => alongRoads(4.6, 0.28, true), [])
  const poleRef = useRef<THREE.InstancedMesh>(null)
  const headRef = useRef<THREE.InstancedMesh>(null)
  const poolRef = useRef<THREE.InstancedMesh>(null)
  const glow = useMemo(() => createGlowTexture(), [])
  const outage = useCityStore((state) => state.activeEvent === 'powerOutage')

  useLayoutEffect(() => {
    const [pole, head, pool] = [poleRef.current, headRef.current, poolRef.current]
    if (!pole || !head || !pool) return
    const matrix = new THREE.Matrix4()
    const turn = new THREE.Quaternion()
    const one = new THREE.Vector3(1, 1, 1)
    const color = new THREE.Color()
    lamps.forEach((lamp, index) => {
      const base = surfaceLevel(lamp.x)
      turn.setFromAxisAngle(THREE.Object3D.DEFAULT_UP, lamp.rotation)
      const reach = new THREE.Vector3(0, 0, 0.42).applyQuaternion(turn)
      pole.setMatrixAt(index, matrix.compose(new THREE.Vector3(lamp.x, base + LAMP_HEIGHT / 2, lamp.z), turn, one))
      head.setMatrixAt(index, matrix.compose(new THREE.Vector3(lamp.x + reach.x, base + LAMP_HEIGHT, lamp.z + reach.z), turn, one))
      pool.setMatrixAt(index, matrix.compose(new THREE.Vector3(lamp.x + reach.x * 1.4, base + 0.075, lamp.z + reach.z * 1.4), flat, one))
      color.setScalar(outage && lamp.x < 0 ? 0 : 1)
      head.setColorAt(index, color)
      pool.setColorAt(index, color)
    })
    for (const mesh of [pole, head, pool]) {
      mesh.instanceMatrix.needsUpdate = true
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
      mesh.computeBoundingSphere()
    }
  }, [lamps, outage])

  useFrame(() => {
    const lights = cityUniforms.uLights.value
    const head = headRef.current?.material as THREE.MeshBasicMaterial | undefined
    head?.color.setRGB(0.55 + lights * 4.2, 0.53 + lights * 2.7, 0.48 + lights * 1.2)
    const pool = poolRef.current
    if (pool) {
      pool.visible = lights > 0.02
      ;(pool.material as THREE.MeshBasicMaterial).opacity = lights * 0.8
    }
  })

  return (
    <group>
      <instancedMesh ref={poleRef} args={[undefined, undefined, lamps.length]}>
        <cylinderGeometry args={[0.022, 0.034, LAMP_HEIGHT, 6]} /><meshStandardMaterial color="#59636a" metalness={0.6} roughness={0.45} />
      </instancedMesh>
      <instancedMesh ref={headRef} args={[undefined, undefined, lamps.length]}>
        <boxGeometry args={[0.1, 0.045, 0.26]} /><meshBasicMaterial />
      </instancedMesh>
      <instancedMesh ref={poolRef} args={[undefined, undefined, lamps.length]} renderOrder={2}>
        <planeGeometry args={[5.2, 5.2]} />
        <meshBasicMaterial map={glow} color="#ffb765" transparent blending={THREE.AdditiveBlending} depthWrite={false} polygonOffset polygonOffsetFactor={-8} polygonOffsetUnits={-16} fog={false} />
      </instancedMesh>
    </group>
  )
}
