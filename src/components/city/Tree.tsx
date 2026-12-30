interface TreeProps {
  position: [number, number, number]
}

export function Tree({ position }: TreeProps) {
  const trunkHeight = 0.5
  const trunkRadius = 0.06
  const foliageHeight = 0.8
  const foliageRadius = 0.35

  return (
    <group position={position}>
      <mesh position={[0, 0.035, 0]} receiveShadow>
        <cylinderGeometry args={[0.23, 0.25, 0.07, 8]} />
        <meshStandardMaterial color="#2c3c43" roughness={0.86} metalness={0.08} />
      </mesh>

      {/* Trunk */}
      <mesh position={[0, trunkHeight / 2, 0]} castShadow>
        <cylinderGeometry args={[trunkRadius, trunkRadius, trunkHeight, 6]} />
        <meshStandardMaterial color="#563822" roughness={0.92} metalness={0.0} />
      </mesh>

      {/* Foliage (Low-poly cone/dodecahedron) */}
      <mesh position={[0, trunkHeight + foliageHeight / 2 - 0.1, 0]} castShadow>
        <coneGeometry args={[foliageRadius, foliageHeight, 5]} />
        <meshStandardMaterial color="#14785f" roughness={0.82} metalness={0.02} />
      </mesh>
      <mesh position={[0, trunkHeight + foliageHeight * 0.72, 0]}>
        <coneGeometry args={[foliageRadius * 0.72, foliageHeight * 0.62, 5]} />
        <meshStandardMaterial color="#1b9474" roughness={0.8} metalness={0.02} />
      </mesh>
    </group>
  )
}
