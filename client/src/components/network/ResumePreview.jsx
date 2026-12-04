import { Text } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'

export function ResumePreview({
  node,
  nodeIndex = 0,
  active,
  proximitiesRef,
  mode = 'dark',
  reducedMotion = false,
}) {
  const { template } = node
  const cardRef = useRef(null)
  const accentMatRef = useRef(null)
  const springRef = useRef({ y: node.previewOffset[1], z: node.previewOffset[2], scale: 0.9, rotY: -0.24 })
  const isLight = mode === 'light'

  const rimSegments = useMemo(() => {
    const plateGeo = new THREE.BoxGeometry(1.66, 2.22, 0.03)
    const edges = new THREE.EdgesGeometry(plateGeo)
    plateGeo.dispose()
    const mat = new THREE.LineBasicMaterial({
      color: template.accent,
      transparent: true,
      opacity: isLight ? 0.58 : 0.48,
    })
    return new THREE.LineSegments(edges, mat)
  }, [isLight, template.accent])

  useEffect(() => {
    return () => {
      rimSegments.geometry.dispose()
      rimSegments.material.dispose()
    }
  }, [rimSegments])

  useFrame((_, delta) => {
    if (!cardRef.current) return
    const prox = proximitiesRef?.current?.[nodeIndex] || 0
    const lift = Math.max(active ? 1 : 0, prox)
    const targetScale = 0.9 + lift * 0.24
    const targetY = node.previewOffset[1] + lift * 0.22
    const targetZ = node.previewOffset[2] + lift * 0.32
    const targetRotY = -0.24 + lift * 0.16

    const k = reducedMotion ? 1 : 1 - Math.exp(-delta * 8)
    const s = springRef.current
    s.scale += (targetScale - s.scale) * k
    s.y += (targetY - s.y) * k
    s.z += (targetZ - s.z) * k
    s.rotY += (targetRotY - s.rotY) * k

    cardRef.current.scale.setScalar(s.scale)
    cardRef.current.position.set(node.previewOffset[0], s.y, s.z)
    cardRef.current.rotation.set(0.05 - lift * 0.05, s.rotY, 0.025 * (1 - lift))

    if (accentMatRef.current) {
      accentMatRef.current.emissiveIntensity = active ? 0.95 : 0.22 + prox * 0.55
    }
  })

  return (
    <group ref={cardRef} position={node.previewOffset} scale={0.9} rotation={[0.05, -0.24, 0.025]}>
      {/* Translucent architectural glass backing plate + accent hairline rim */}
      <mesh position={[0, 0, -0.03]}>
        <boxGeometry args={[1.66, 2.22, 0.03]} />
        <meshStandardMaterial
          color={isLight ? '#f4efe6' : '#26241d'}
          metalness={0.22}
          roughness={0.35}
          transparent
          opacity={isLight ? 0.42 : 0.36}
        />
      </mesh>
      <primitive object={rimSegments} position={[0, 0, -0.03]} />

      {/* Cream resume paper face */}
      <mesh>
        <boxGeometry args={[1.54, 2.1, 0.04]} />
        <meshStandardMaterial color="#efe7d7" roughness={0.5} metalness={0.04} />
      </mesh>

      {/* Template accent bar */}
      <mesh position={[0, 0.9, 0.03]}>
        <boxGeometry args={[1.34, 0.085, 0.018]} />
        <meshStandardMaterial
          ref={accentMatRef}
          color={template.accent}
          emissive={template.accent}
          emissiveIntensity={0.25}
          roughness={0.35}
        />
      </mesh>

      {/* Title & role */}
      <Text
        position={[-0.58, 0.62, 0.055]}
        fontSize={0.1}
        maxWidth={1.14}
        anchorX="left"
        color="#14150f"
      >
        {template.title}
      </Text>
      <Text
        position={[-0.58, 0.43, 0.055]}
        fontSize={0.054}
        maxWidth={1.14}
        anchorX="left"
        color="#4f4a3f"
      >
        {template.role}
      </Text>

      {/* Structured mini-resume content lines */}
      {[
        { y: 0.16, w: 1.18, o: 0.52 },
        { y: 0.01, w: 0.96, o: 0.36 },
        { y: -0.14, w: 1.12, o: 0.45 },
        { y: -0.29, w: 0.88, o: 0.32 },
        { y: -0.44, w: 1.04, o: 0.4 },
      ].map((line) => (
        <mesh key={line.y} position={[(line.w - 1.18) / 2, line.y, 0.048]}>
          <boxGeometry args={[line.w, 0.024, 0.012]} />
          <meshBasicMaterial color="#25271f" transparent opacity={line.o} />
        </mesh>
      ))}

      {/* Stack pills */}
      {template.stack.map((item, index) => (
        <group key={item} position={[-0.41 + index * 0.41, -0.78, 0.05]}>
          <mesh>
            <boxGeometry args={[0.34, 0.12, 0.014]} />
            <meshBasicMaterial color="#dcd2bf" />
          </mesh>
          <Text position={[0, 0, 0.012]} fontSize={0.044} anchorX="center" anchorY="middle" color={template.accent}>
            {item}
          </Text>
        </group>
      ))}
    </group>
  )
}
