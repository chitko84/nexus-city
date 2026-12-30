import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { useCityStore } from '../../store/useCityStore'

function createSkyGeometry(horizonColor: string, middleColor: string, zenithColor: string) {
  const geometry = new THREE.SphereGeometry(150, 32, 18, 0, Math.PI * 2, 0, Math.PI / 2)
  const positions = geometry.attributes.position
  const colors: number[] = []
  const horizon = new THREE.Color(horizonColor)
  const middle = new THREE.Color(middleColor)
  const zenith = new THREE.Color(zenithColor)

  for (let index = 0; index < positions.count; index += 1) {
    const height = THREE.MathUtils.clamp(positions.getY(index) / 150, 0, 1)
    const color =
      height < 0.34
        ? horizon.clone().lerp(middle, height / 0.34)
        : middle.clone().lerp(zenith, Math.pow((height - 0.34) / 0.66, 0.8))
    colors.push(color.r, color.g, color.b)
  }

  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
  return geometry
}

function createStarGeometry() {
  const positions = new Float32Array(90 * 3)

  for (let index = 0; index < 90; index += 1) {
    const angle = (index * 2.399963) % (Math.PI * 2)
    const variation = (Math.sin(index * 17.17) + 1) * 0.5
    const elevation = 0.2 + variation * 1.12
    const radius = 138 + (index % 5) * 0.8
    positions[index * 3] = Math.cos(angle) * Math.cos(elevation) * radius
    positions[index * 3 + 1] = Math.sin(elevation) * radius
    positions[index * 3 + 2] = Math.sin(angle) * Math.cos(elevation) * radius
  }

  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  return geometry
}

export function SkyHorizon() {
  const weatherMode = useCityStore((state) => state.weatherMode)
  const timeOfDay = useCityStore((state) => state.timeOfDay)
  const isNight = timeOfDay === 'night'

  let horizonColor = '#b8d9dc'
  let middleColor = '#73abc0'
  let zenithColor = '#376d91'

  if (isNight) {
    horizonColor = weatherMode === 'fog' ? '#151b24' : '#080f1c'
    middleColor = weatherMode === 'fog' ? '#0d131d' : '#040a14'
    zenithColor = '#01040b'
  } else if (weatherMode === 'rain') {
    horizonColor = '#84999d'
    middleColor = '#526f7a'
    zenithColor = '#2e4959'
  } else if (weatherMode === 'fog') {
    horizonColor = '#b6bfba'
    middleColor = '#929f9d'
    zenithColor = '#718388'
  }

  const skyGeometry = useMemo(
    () => createSkyGeometry(horizonColor, middleColor, zenithColor),
    [horizonColor, middleColor, zenithColor],
  )
  const starGeometry = useMemo(() => createStarGeometry(), [])

  useEffect(
    () => () => {
      skyGeometry.dispose()
    },
    [skyGeometry],
  )

  useEffect(
    () => () => {
      starGeometry.dispose()
    },
    [starGeometry],
  )

  return (
    <group>
      <mesh geometry={skyGeometry} renderOrder={-100}>
        <meshBasicMaterial
          vertexColors
          side={THREE.BackSide}
          depthWrite={false}
          fog={false}
        />
      </mesh>

      <mesh position={[0, 3, 0]} renderOrder={-95}>
        <cylinderGeometry args={[148, 148, 10, 48, 1, true]} />
        <meshBasicMaterial
          color={horizonColor}
          side={THREE.BackSide}
          transparent
          opacity={weatherMode === 'fog' ? 0.03 : isNight ? 0.055 : 0.07}
          depthWrite={false}
          fog={false}
        />
      </mesh>

      {isNight && weatherMode !== 'fog' && (
        <points geometry={starGeometry} renderOrder={-90}>
          <pointsMaterial
            color="#b9d9f2"
            size={0.24}
            sizeAttenuation
            transparent
            opacity={weatherMode === 'rain' ? 0.12 : 0.42}
            depthWrite={false}
            fog={false}
            toneMapped={false}
          />
        </points>
      )}
    </group>
  )
}
