import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { Environment } from '@react-three/drei'
import * as THREE from 'three'
import { useCityStore } from '../../store/useCityStore'
import { atmosphereFor, type AtmospherePreset } from '../../world/atmosphere'
import { cityUniforms } from '../../world/facadeMaterial'

const skyVertex = /* glsl */ `
  varying vec3 vDirection;
  void main() {
    vDirection = normalize(position);
    vec4 view = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * view;
  }
`

const skyFragment = /* glsl */ `
  varying vec3 vDirection;
  uniform vec3 uZenith, uHorizon, uGlow, uSun, uSunColor;
  uniform float uGlowStrength, uStars, uCover, uTime, uNight, uDisc;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
  }
  float fbm(vec2 p) {
    float v = 0.0, a = 0.5;
    for (int i = 0; i < 5; i++) { v += a * noise(p); p = p * 2.03 + 17.0; a *= 0.5; }
    return v;
  }

  void main() {
    vec3 dir = normalize(vDirection);
    float up = max(dir.y, 0.0);
    vec3 color = mix(uHorizon, uZenith, 1.0 - exp(-up * 4.2));
    float toSun = max(dot(dir, uSun), 0.0);
    // Warm band that hugs the horizon on the sun's side.
    float side = pow(max(dot(normalize(dir.xz + 1e-4), normalize(uSun.xz)), 0.0), 2.0);
    color += uGlow * uGlowStrength * side * exp(-up * 7.0) * 0.45;
    color += uGlow * uGlowStrength * (pow(toSun, 8.0) * 0.28 + pow(toSun, 90.0) * 0.7);

    if (uStars > 0.01 && dir.y > 0.0) {
      vec2 sphere = vec2(atan(dir.z, dir.x) * 95.0, asin(dir.y) * 120.0);
      vec2 id = floor(sphere);
      float seed = hash(id);
      vec2 offset = fract(sphere) - 0.5;
      float star = step(0.972, seed) * smoothstep(0.24, 0.0, length(offset));
      color += vec3(0.8, 0.9, 1.0) * star * (0.5 + 2.0 * hash(id + 3.0)) * uStars * smoothstep(0.03, 0.3, dir.y);
    }

    float angle = acos(clamp(dot(dir, uSun), -1.0, 1.0));
    vec3 moon = vec3(1.7, 1.85, 2.2) * (0.72 + 0.4 * noise(dir.xy * 95.0));
    color += mix(uSunColor * 16.0, moon, uNight) * smoothstep(mix(0.024, 0.034, uNight), mix(0.017, 0.031, uNight), angle) * uDisc;

    if (dir.y > 0.012) {
      vec2 plane = dir.xz / (dir.y + 0.12) * 0.9 + uTime * 0.004;
      float density = fbm(plane + fbm(plane * 1.7) * 0.7);
      float cover = smoothstep(mix(0.54, 0.22, uCover), mix(0.82, 0.72, uCover), density);
      float shade = fbm(plane + uSun.xz * 0.16);
      vec3 cloudLight = mix(uHorizon * 1.05, vec3(1.0), 0.45 * (1.0 - uNight)) + uGlow * uGlowStrength * pow(toSun, 3.0) * 0.5;
      vec3 cloud = mix(cloudLight, mix(uZenith, uHorizon, 0.55) * 0.85, smoothstep(0.3, 0.75, shade));
      color = mix(color, cloud, cover * smoothstep(0.012, 0.16, dir.y) * mix(0.8, 0.45, uNight));
    }
    gl_FragColor = vec4(color, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`

function createSkyMaterial() {
  return new THREE.ShaderMaterial({
    vertexShader: skyVertex,
    fragmentShader: skyFragment,
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: {
      uZenith: { value: new THREE.Color() }, uHorizon: { value: new THREE.Color() }, uGlow: { value: new THREE.Color() },
      uSun: { value: new THREE.Vector3(0, 1, 0) }, uSunColor: { value: new THREE.Color() }, uGlowStrength: { value: 0 },
      uStars: { value: 0 }, uCover: { value: 0 }, uTime: { value: 0 }, uNight: { value: 0 }, uDisc: { value: 1 },
    },
  })
}

function applySky(material: THREE.ShaderMaterial, preset: AtmospherePreset, blend: number, cover: number, night: number, disc: number) {
  const u = material.uniforms
  const ease = (key: string, value: number) => { u[key].value = THREE.MathUtils.lerp(u[key].value as number, value, blend) }
  ;(u.uZenith.value as THREE.Color).lerp(scratch.set(preset.zenith), blend)
  ;(u.uHorizon.value as THREE.Color).lerp(scratch.set(preset.horizon), blend)
  ;(u.uGlow.value as THREE.Color).lerp(scratch.set(preset.glow), blend)
  ;(u.uSunColor.value as THREE.Color).lerp(scratch.set(preset.sunColor), blend)
  ;(u.uSun.value as THREE.Vector3).lerp(sunVector.set(...preset.sunDirection).normalize(), blend).normalize()
  ease('uGlowStrength', preset.glowStrength)
  ease('uStars', preset.stars)
  ease('uCover', cover)
  ease('uNight', night)
  ease('uDisc', disc)
}

const scratch = new THREE.Color()
const sunVector = new THREE.Vector3()

export function Atmosphere() {
  const timeOfDay = useCityStore((state) => state.timeOfDay)
  const weatherMode = useCityStore((state) => state.weatherMode)
  const activeEvent = useCityStore((state) => state.activeEvent)
  const quality = useCityStore((state) => state.quality)
  const { gl, scene, camera } = useThree()
  const polluted = activeEvent === 'pollutionSpike'
  const preset = useMemo(() => atmosphereFor(timeOfDay, weatherMode, polluted), [polluted, timeOfDay, weatherMode])
  const cover = weatherMode === 'sunny' ? 0.12 : 1
  const night = timeOfDay === 'night' ? 1 : 0
  const disc = weatherMode === 'sunny' && !polluted ? 1 : 0

  const sky = useMemo(() => createSkyMaterial(), [])
  const domeRef = useRef<THREE.Mesh>(null)
  const sunRef = useRef<THREE.DirectionalLight>(null)
  const fillRef = useRef<THREE.HemisphereLight>(null)
  const started = useRef(false)
  // The reflection probe is captured once per setting, from the finished sky rather than mid-transition.
  // The sun disc is left out because the key light already provides its highlight.
  const probeSky = useMemo(() => {
    const material = createSkyMaterial()
    applySky(material, preset, 1, cover, night, 0)
    return material
  }, [cover, night, preset])

  useEffect(() => () => sky.dispose(), [sky])
  useEffect(() => () => probeSky.dispose(), [probeSky])

  useFrame((_, delta) => {
    const blend = started.current ? 1 - Math.exp(-Math.min(delta, 0.1) * 2.6) : 1
    started.current = true
    applySky(sky, preset, blend, cover, night, disc)
    sky.uniforms.uTime.value += delta
    cityUniforms.uTime.value += delta
    cityUniforms.uLights.value = THREE.MathUtils.lerp(cityUniforms.uLights.value, preset.lights, blend)
    cityUniforms.uWet.value = THREE.MathUtils.lerp(cityUniforms.uWet.value, weatherMode === 'rain' ? 1 : 0, blend)
    cityUniforms.uOutage.value = activeEvent === 'powerOutage' ? 1 : 0

    domeRef.current?.position.copy(camera.position)
    const sun = sunRef.current
    const fill = fillRef.current
    if (sun && fill) {
      sun.position.copy(sky.uniforms.uSun.value as THREE.Vector3).multiplyScalar(150)
      sun.color.lerp(scratch.set(preset.sunColor), blend)
      sun.intensity = THREE.MathUtils.lerp(sun.intensity, preset.sunIntensity, blend)
      fill.color.lerp(scratch.set(preset.skyFill), blend)
      fill.groundColor.lerp(scratch.set(preset.groundFill), blend)
      fill.intensity = THREE.MathUtils.lerp(fill.intensity, preset.fillIntensity, blend)
    }
    const fog = scene.fog as THREE.Fog | null
    if (fog) {
      fog.color.copy(sky.uniforms.uHorizon.value as THREE.Color)
      fog.near = THREE.MathUtils.lerp(fog.near, preset.fogNear, blend)
      fog.far = THREE.MathUtils.lerp(fog.far, preset.fogFar, blend)
    }
    gl.toneMappingExposure = THREE.MathUtils.lerp(gl.toneMappingExposure, preset.exposure, blend)
    scene.environmentIntensity = THREE.MathUtils.lerp(scene.environmentIntensity, preset.environment, blend)
  })

  const shadowSize = quality === 'high' ? 4096 : 2048
  return (
    <>
      <fog attach="fog" args={[preset.horizon, preset.fogNear, preset.fogFar]} />
      <mesh ref={domeRef} material={sky} renderOrder={-10} frustumCulled={false}>
        <sphereGeometry args={[1200, 48, 32]} />
      </mesh>
      <Environment key={`${timeOfDay}-${weatherMode}-${polluted}`} frames={1} resolution={128}>
        <mesh material={probeSky}><sphereGeometry args={[50, 32, 24]} /></mesh>
      </Environment>
      <hemisphereLight ref={fillRef} args={[preset.skyFill, preset.groundFill, preset.fillIntensity]} />
      <directionalLight
        key={shadowSize}
        ref={sunRef}
        castShadow
        intensity={preset.sunIntensity}
        shadow-mapSize={[shadowSize, shadowSize]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.06}
      >
        <orthographicCamera attach="shadow-camera" args={[-82, 82, 74, -74, 20, 300]} />
      </directionalLight>
    </>
  )
}
