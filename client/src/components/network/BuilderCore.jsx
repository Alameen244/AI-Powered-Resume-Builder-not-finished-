import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { BuilderCoreDocument } from './BuilderCoreDocument.jsx'
import { createBeamHaloTexture } from './BuilderCoreTexture.js'

export function BuilderCore({
  active,
  mode = 'dark',
  setActive,
  pointerRef,
  reducedMotion = false,
}) {
  const groupRef = useRef(null)
  const beamRef = useRef(null)
  const beamGlowRef = useRef(null)
  const ringOuterRef = useRef(null)
  const ringInnerRef = useRef(null)
  const atsRingRef = useRef(null)
  const elapsedRef = useRef(0)
  const isLight = mode === 'light'

  const haloTex = useMemo(() => createBeamHaloTexture(), [])

  const rimSegments = useMemo(() => {
    const geo = new THREE.BoxGeometry(2.26, 2.98, 0.045)
    const edges = new THREE.EdgesGeometry(geo)
    geo.dispose()
    const mat = new THREE.LineBasicMaterial({
      color: isLight ? '#b68b32' : '#c8a45d',
      transparent: true,
      opacity: isLight ? 0.68 : 0.62,
    })
    return new THREE.LineSegments(edges, mat)
  }, [isLight])

  useEffect(() => {
    return () => {
      rimSegments.geometry.dispose()
      rimSegments.material.dispose()
      haloTex.dispose()
    }
  }, [rimSegments, haloTex])

  useFrame((_, delta) => {
    elapsedRef.current += delta
    const t = elapsedRef.current
    const px = reducedMotion ? 0 : pointerRef?.current?.x || 0
    const py = reducedMotion ? 0 : pointerRef?.current?.y || 0

    if (groupRef.current) {
      const targetRotY = (reducedMotion ? 0.12 : Math.sin(t * 0.45) * 0.14) + px * 0.24
      const targetRotX = -0.04 + py * -0.14
      const targetY = -0.35 + (reducedMotion ? 0 : Math.sin(t * 0.72) * 0.1)
      const k = 1 - Math.exp(-delta * 5)

      groupRef.current.rotation.y += (targetRotY - groupRef.current.rotation.y) * k
      groupRef.current.rotation.x += (targetRotX - groupRef.current.rotation.x) * k
      groupRef.current.position.y += (targetY - groupRef.current.position.y) * k
      groupRef.current.scale.setScalar(active ? 1.06 : 1)
    }

    if (beamRef.current && !reducedMotion) {
      beamRef.current.position.y = Math.sin(t * 1.45) * 1.18
    }

    if (beamGlowRef.current && !reducedMotion) {
      beamGlowRef.current.opacity = active ? 0.75 : 0.42 + Math.sin(t * 3.2) * 0.1
    }

    if (ringOuterRef.current && !reducedMotion) {
      ringOuterRef.current.rotation.z = t * 0.18
      ringOuterRef.current.rotation.x = 0.42 + py * 0.12
    }

    if (ringInnerRef.current && !reducedMotion) {
      ringInnerRef.current.rotation.z = -t * 0.26
      ringInnerRef.current.rotation.y = -0.35 + px * 0.15
    }

    if (atsRingRef.current && !reducedMotion) {
      atsRingRef.current.rotation.z = t * 0.45
    }
  })

  const frameColor = isLight ? '#f4efe6' : '#26231c'
  const paperColor = isLight ? '#fff9ec' : '#f2eadb'
  const lineDark = isLight ? '#171b14' : '#23271e'
  const lineMuted = isLight ? '#5f6b5a' : '#6f7565'

  return (
    <group
      ref={groupRef}
      position={[0, -0.35, -1.45]}
      onPointerEnter={() => setActive('builder-core')}
      onPointerLeave={() => setActive(null)}
    >
      <mesh ref={ringOuterRef} position={[0, 0, -0.18]}>
        <torusGeometry args={[2.15, 0.013, 12, 84]} />
        <meshStandardMaterial
          color="#c8a45d"
          emissive="#c8a45d"
          emissiveIntensity={active ? 0.85 : 0.35}
          transparent
          opacity={0.55}
          metalness={0.75}
          roughness={0.25}
        />
      </mesh>
      <mesh ref={ringInnerRef} position={[0, 0, -0.12]}>
        <torusGeometry args={[1.76, 0.01, 10, 72]} />
        <meshStandardMaterial
          color="#7f9b72"
          emissive="#7f9b72"
          emissiveIntensity={active ? 0.75 : 0.3}
          transparent
          opacity={0.48}
          metalness={0.7}
          roughness={0.3}
        />
      </mesh>

      <mesh position={[0, 0, -0.045]}>
        <boxGeometry args={[2.26, 2.98, 0.045]} />
        <meshStandardMaterial
          color={frameColor}
          metalness={0.28}
          roughness={0.26}
          transparent
          opacity={isLight ? 0.44 : 0.34}
        />
      </mesh>
      <primitive object={rimSegments} position={[0, 0, -0.045]} />

      <mesh position={[0, 1.48, 0]}>
        <boxGeometry args={[2.12, 0.016, 0.07]} />
        <meshStandardMaterial
          color="#c8a45d"
          metalness={0.85}
          roughness={0.22}
          emissive="#c8a45d"
          emissiveIntensity={0.32}
        />
      </mesh>

      <BuilderCoreDocument
        active={active}
        paperColor={paperColor}
        lineDark={lineDark}
        lineMuted={lineMuted}
        atsRingRef={atsRingRef}
        beamRef={beamRef}
        beamGlowRef={beamGlowRef}
        haloTex={haloTex}
      />
    </group>
  )
}
