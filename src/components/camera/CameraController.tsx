import { useEffect, useMemo, useRef } from 'react'
import { OrbitControls } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'
import * as THREE from 'three'
import { buildingsData } from '../../data/buildings'
import { useCityStore } from '../../store/useCityStore'
import { tourStops } from '../../world/tour'
import * as viewpoints from './viewpoints'
import {
  resetStreetTouchMovement,
  streetTouchState,
  type StreetMovement,
} from '../../controls/streetInput'

const OVERVIEW_POSITION = new THREE.Vector3(...viewpoints.OVERVIEW_POSITION)
const OVERVIEW_TARGET = new THREE.Vector3(...viewpoints.OVERVIEW_TARGET)
const STREET_POSITION = new THREE.Vector3(4.2, 1.65, 10)
const STREET_TARGET = new THREE.Vector3(4.2, 1.65, 0)
const STREET_HEIGHT = 1.65
const CITY_MIN_X = -65
const CITY_MAX_X = 182
const CITY_MIN_Z = -56
const CITY_MAX_Z = 58
const OVERVIEW_MIN_X = -32
const OVERVIEW_MAX_X = 165
const OVERVIEW_MIN_Z = -65
const OVERVIEW_MAX_Z = 68

function streetCameraHeight(x: number, z: number) {
  const inMetroRamp = x >= -24.2 && x <= -21.8 && z >= 13 && z <= 18
  if (inMetroRamp) {
    return THREE.MathUtils.lerp(STREET_HEIGHT, -2.25, (z - 13) / 5)
  }

  const inUndergroundStation = x >= -31 && x <= -9 && z >= 17.5 && z <= 22
  return inUndergroundStation ? -2.25 : STREET_HEIGHT
}

function constrainToStreetLevel(position: THREE.Vector3) {
  const x = THREE.MathUtils.clamp(position.x, CITY_MIN_X, CITY_MAX_X)
  const z = THREE.MathUtils.clamp(position.z, CITY_MIN_Z, CITY_MAX_Z)
  position.set(x, streetCameraHeight(x, z), z)
}

const IDLE_MS = 9000
const viewPosition = new THREE.Vector3()
const viewTarget = new THREE.Vector3()
const reducedMotion = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

const keyMap: Partial<Record<string, StreetMovement>> = {
  KeyW: 'forward',
  KeyS: 'backward',
  KeyA: 'left',
  KeyD: 'right',
  ShiftLeft: 'fast',
  ShiftRight: 'fast',
}

export function CameraController() {
  const cameraMode = useCityStore((state) => state.cameraMode)
  const setCameraMode = useCityStore((state) => state.setCameraMode)
  const selectedBuildingId = useCityStore((state) => state.selectedBuildingId)
  const tourStep = useCityStore((state) => state.tourStep)
  const { camera, gl, size } = useThree()
  const controlsRef = useRef<OrbitControlsImpl>(null)
  const destinationPosition = useRef(OVERVIEW_POSITION.clone())
  const destinationTarget = useRef(OVERVIEW_TARGET.clone())
  const destinationQuaternion = useRef(new THREE.Quaternion())
  const transitionActive = useRef(false)
  // The first move is a slow fly-in; later moves are quicker.
  const transitionRate = useRef(0.95)
  const introDone = useRef(false)
  const lastInput = useRef(0)
  const yaw = useRef(0)
  const pitch = useRef(0)
  const isLooking = useRef(false)
  const lastPointerPosition = useRef({ x: 0, y: 0 })
  const pressedKeys = useRef<Record<StreetMovement, boolean>>({
    forward: false,
    backward: false,
    left: false,
    right: false,
    fast: false,
  })
  const forwardVector = useRef(new THREE.Vector3())
  const rightVector = useRef(new THREE.Vector3())
  const movementVector = useRef(new THREE.Vector3())
  const overviewForward = useRef(new THREE.Vector3())
  const overviewRight = useRef(new THREE.Vector3())
  const overviewMovement = useRef(new THREE.Vector3())
  const overviewKeys = useRef({ forward: false, backward: false, left: false, right: false, fast: false })

  const selectedBuilding = useMemo(
    () => buildingsData.find((building) => building.id === selectedBuildingId),
    [selectedBuildingId],
  )

  useEffect(() => {
    if (cameraMode === 'buildingFocus' && !selectedBuilding) {
      setCameraMode('overview')
      return
    }

    if (cameraMode === 'overview') {
      const stop = tourStep === null ? null : tourStops[tourStep]
      destinationPosition.current.copy(stop ? viewPosition.set(...stop.position) : OVERVIEW_POSITION)
      destinationTarget.current.copy(stop ? viewTarget.set(...stop.target) : OVERVIEW_TARGET)
      // Narrow screens stand further back so the same buildings stay in view.
      const narrow = THREE.MathUtils.clamp(1.25 / (size.width / size.height), 1, 1.75)
      destinationPosition.current.sub(destinationTarget.current).multiplyScalar(narrow).add(destinationTarget.current)
    } else if (cameraMode === 'buildingFocus' && selectedBuilding) {
      const target = new THREE.Vector3(...selectedBuilding.position)
      const largestDimension = Math.max(
        selectedBuilding.width,
        selectedBuilding.depth,
        selectedBuilding.height,
      )
      const distance = Math.max(7, largestDimension * 1.25)
      const offset = new THREE.Vector3(0.82, 0.5, 0.82).normalize().multiplyScalar(distance)

      destinationTarget.current.copy(target)
      destinationPosition.current.copy(target).add(offset)
      destinationPosition.current.y = Math.max(destinationPosition.current.y, 2.5)
    } else if (cameraMode === 'street') {
      destinationPosition.current.copy(STREET_POSITION)
      destinationTarget.current.copy(STREET_TARGET)
      const lookMatrix = new THREE.Matrix4().lookAt(
        destinationPosition.current,
        destinationTarget.current,
        camera.up,
      )
      destinationQuaternion.current.setFromRotationMatrix(lookMatrix)
      yaw.current = 0
      pitch.current = 0
    }

    transitionRate.current = !introDone.current ? 0.95 : tourStep !== null ? 1.3 : 2.6
    transitionActive.current = true
    // The window size only matters at the moment a move starts.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [camera, cameraMode, selectedBuilding, setCameraMode, tourStep])

  useEffect(() => {
    const controls = controlsRef.current
    if (!controls) return
    // Grabbing the view always wins over an automatic move.
    const takeOver = () => {
      transitionActive.current = false
      introDone.current = true
      lastInput.current = performance.now()
    }
    controls.addEventListener('start', takeOver)
    controls.addEventListener('end', takeOver)
    return () => {
      controls.removeEventListener('start', takeOver)
      controls.removeEventListener('end', takeOver)
    }
  }, [])

  useEffect(() => {
    if (cameraMode !== 'street') {
      isLooking.current = false
      resetStreetTouchMovement()
      for (const key of Object.keys(pressedKeys.current) as StreetMovement[]) {
        pressedKeys.current[key] = false
      }
      return
    }

    const canvas = gl.domElement

    const handleKeyDown = (event: KeyboardEvent) => {
      const movementKey = keyMap[event.code]
      if (!movementKey) return
      pressedKeys.current[movementKey] = true
      event.preventDefault()
    }

    const handleKeyUp = (event: KeyboardEvent) => {
      const movementKey = keyMap[event.code]
      if (!movementKey) return
      pressedKeys.current[movementKey] = false
    }

    const handlePointerDown = (event: PointerEvent) => {
      if (event.button !== 0) return
      isLooking.current = true
      lastPointerPosition.current.x = event.clientX
      lastPointerPosition.current.y = event.clientY
    }

    const handlePointerUp = () => {
      isLooking.current = false
    }

    const handlePointerMove = (event: PointerEvent) => {
      if (!isLooking.current || transitionActive.current) return
      const deltaX = event.pointerType === 'touch'
        ? event.clientX - lastPointerPosition.current.x
        : event.movementX
      const deltaY = event.pointerType === 'touch'
        ? event.clientY - lastPointerPosition.current.y
        : event.movementY
      lastPointerPosition.current.x = event.clientX
      lastPointerPosition.current.y = event.clientY
      yaw.current -= deltaX * 0.0022
      pitch.current -= deltaY * 0.0022
      pitch.current = THREE.MathUtils.clamp(pitch.current, -Math.PI * 0.42, Math.PI * 0.42)
    }

    const handleBlur = () => {
      isLooking.current = false
      resetStreetTouchMovement()
      for (const key of Object.keys(pressedKeys.current) as StreetMovement[]) {
        pressedKeys.current[key] = false
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('keyup', handleKeyUp)
    window.addEventListener('pointerup', handlePointerUp)
    window.addEventListener('pointercancel', handlePointerUp)
    window.addEventListener('pointermove', handlePointerMove)
    window.addEventListener('blur', handleBlur)
    canvas.addEventListener('pointerdown', handlePointerDown)

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('keyup', handleKeyUp)
      window.removeEventListener('pointerup', handlePointerUp)
      window.removeEventListener('pointercancel', handlePointerUp)
      window.removeEventListener('pointermove', handlePointerMove)
      window.removeEventListener('blur', handleBlur)
      canvas.removeEventListener('pointerdown', handlePointerDown)
      resetStreetTouchMovement()
    }
  }, [cameraMode, gl])

  useEffect(() => {
    if (cameraMode !== 'overview') {
      Object.keys(overviewKeys.current).forEach((key) => {
        overviewKeys.current[key as keyof typeof overviewKeys.current] = false
      })
      return
    }

    const overviewMap: Partial<Record<string, keyof typeof overviewKeys.current>> = {
      ArrowUp: 'forward', KeyW: 'forward', ArrowDown: 'backward', KeyS: 'backward',
      ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
      ShiftLeft: 'fast', ShiftRight: 'fast',
    }
    const updateKey = (event: KeyboardEvent, pressed: boolean) => {
      const key = overviewMap[event.code]
      if (!key) return
      overviewKeys.current[key] = pressed
      event.preventDefault()
    }
    const down = (event: KeyboardEvent) => updateKey(event, true)
    const up = (event: KeyboardEvent) => updateKey(event, false)
    const clear = () => Object.keys(overviewKeys.current).forEach((key) => {
      overviewKeys.current[key as keyof typeof overviewKeys.current] = false
    })
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    window.addEventListener('blur', clear)
    return () => {
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
      window.removeEventListener('blur', clear)
      clear()
    }
  }, [cameraMode])

  useFrame((_, delta) => {
    const controls = controlsRef.current

    if (transitionActive.current) {
      const blend = 1 - Math.exp(-Math.min(delta, 0.1) * transitionRate.current)
      const heldHeight = camera.position.y
      camera.position.lerp(destinationPosition.current, blend)
      // Stay above the rooftops until the camera is nearly over the street, then drop down.
      if (cameraMode === 'street' && Math.hypot(camera.position.x - destinationPosition.current.x, camera.position.z - destinationPosition.current.z) > 1.5) {
        camera.position.y = THREE.MathUtils.lerp(heldHeight, Math.max(heldHeight, 20), blend)
      }

      if (cameraMode === 'street') {
        camera.quaternion.slerp(destinationQuaternion.current, blend)
      } else if (controls) {
        controls.target.lerp(destinationTarget.current, blend)
        controls.update()
      }

      const positionSettled = camera.position.distanceToSquared(destinationPosition.current) < 0.04
      const targetSettled =
        cameraMode === 'street'
          ? camera.quaternion.angleTo(destinationQuaternion.current) < 0.006
          : !controls || controls.target.distanceToSquared(destinationTarget.current) < 0.04

      if (positionSettled && targetSettled) {
        transitionActive.current = false
        introDone.current = true
      }
      return
    }

    if (cameraMode === 'overview' && controls) {
      const forwardInput = Number(overviewKeys.current.forward) - Number(overviewKeys.current.backward)
      const rightInput = Number(overviewKeys.current.right) - Number(overviewKeys.current.left)
      const idle = performance.now() - lastInput.current > IDLE_MS
      controls.autoRotate = !reducedMotion && (tourStep !== null || idle)
      if (forwardInput !== 0 || rightInput !== 0) {
        lastInput.current = performance.now()
        controls.autoRotate = false
        overviewForward.current.copy(controls.target).sub(camera.position).setY(0).normalize()
        overviewRight.current.set(-overviewForward.current.z, 0, overviewForward.current.x)
        overviewMovement.current
          .copy(overviewForward.current)
          .multiplyScalar(forwardInput)
          .addScaledVector(overviewRight.current, rightInput)
          .normalize()
          .multiplyScalar((overviewKeys.current.fast ? 22 : 10) * Math.min(delta, 0.05))

        const nextX = THREE.MathUtils.clamp(controls.target.x + overviewMovement.current.x, OVERVIEW_MIN_X, OVERVIEW_MAX_X)
        const nextZ = THREE.MathUtils.clamp(controls.target.z + overviewMovement.current.z, OVERVIEW_MIN_Z, OVERVIEW_MAX_Z)
        overviewMovement.current.set(nextX - controls.target.x, 0, nextZ - controls.target.z)
        controls.target.add(overviewMovement.current)
        camera.position.add(overviewMovement.current)
        controls.update()
      }
      return
    }

    if (cameraMode !== 'street') return

    camera.rotation.set(pitch.current, yaw.current, 0, 'YXZ')

    const forwardInput = Number(pressedKeys.current.forward || streetTouchState.forward) -
      Number(pressedKeys.current.backward || streetTouchState.backward)
    const rightInput = Number(pressedKeys.current.right || streetTouchState.right) -
      Number(pressedKeys.current.left || streetTouchState.left)
    if (forwardInput === 0 && rightInput === 0) return

    forwardVector.current.set(-Math.sin(yaw.current), 0, -Math.cos(yaw.current))
    rightVector.current.set(Math.cos(yaw.current), 0, -Math.sin(yaw.current))
    movementVector.current
      .copy(forwardVector.current)
      .multiplyScalar(forwardInput)
      .addScaledVector(rightVector.current, rightInput)
      .normalize()

    const movementSpeed = pressedKeys.current.fast || streetTouchState.fast ? 5.2 : 3
    camera.position.addScaledVector(movementVector.current, movementSpeed * Math.min(delta, 0.05))
    constrainToStreetLevel(camera.position)
  })

  const focusSize = selectedBuilding
    ? Math.max(selectedBuilding.width, selectedBuilding.depth, selectedBuilding.height)
    : 5

  return (
    <OrbitControls
      ref={controlsRef}
      enabled={cameraMode !== 'street'}
      enableDamping
      autoRotateSpeed={0.22}
      dampingFactor={0.06}
      enablePan={cameraMode === 'overview'}
      screenSpacePanning
      touches={{
        ONE: THREE.TOUCH.ROTATE,
        TWO: cameraMode === 'overview' ? THREE.TOUCH.DOLLY_PAN : THREE.TOUCH.DOLLY_ROTATE,
      }}
      minDistance={cameraMode === 'buildingFocus' ? Math.max(3.5, focusSize * 0.6) : 5}
      maxDistance={cameraMode === 'buildingFocus' ? Math.max(10, focusSize * 2.5) : 155}
      minPolarAngle={cameraMode === 'buildingFocus' ? 0.35 : 0}
      maxPolarAngle={Math.PI / 2 - 0.03}
    />
  )
}
