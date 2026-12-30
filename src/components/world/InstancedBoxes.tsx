import { useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import type { MassBox } from '../../world/massing'
import { setFacadeAttribute } from '../../world/facadeMaterial'

export interface PlacedBox extends MassBox { color?: string; seed?: number; busy?: number }

const matrix = new THREE.Matrix4()
const position = new THREE.Vector3()
const scale = new THREE.Vector3()
const upright = new THREE.Quaternion()
const tint = new THREE.Color()

interface Props {
  boxes: PlacedBox[]
  material: THREE.Material
  facade?: boolean
  castShadow?: boolean
}

export function InstancedBoxes({ boxes, material, facade = false, castShadow = false }: Props) {
  const ref = useRef<THREE.InstancedMesh>(null)
  const geometry = useMemo(() => {
    const box = new THREE.BoxGeometry(1, 1, 1)
    if (facade) setFacadeAttribute(box, boxes.map((b) => [b.style, b.seed ?? 1, b.busy ?? 0.5, b.y - b.h / 2 > 0.6 ? 1 : 0]))
    return box
  }, [boxes, facade])

  useLayoutEffect(() => {
    const mesh = ref.current
    if (!mesh) return
    boxes.forEach((box, index) => {
      mesh.setMatrixAt(index, matrix.compose(position.set(box.x, box.y, box.z), upright, scale.set(box.w, box.h, box.d)))
      if (box.color) mesh.setColorAt(index, tint.set(box.color))
    })
    mesh.instanceMatrix.needsUpdate = true
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
    mesh.computeBoundingSphere()
    return () => geometry.dispose()
  }, [boxes, geometry])

  return <instancedMesh key={boxes.length} ref={ref} args={[geometry, material, boxes.length]} castShadow={castShadow} receiveShadow />
}
