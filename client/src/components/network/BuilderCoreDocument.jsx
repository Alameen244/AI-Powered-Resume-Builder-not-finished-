import { Text } from '@react-three/drei'
import * as THREE from 'three'

const EXPERIENCE_BARS = [0.43, 0.31, 0.19, 0.03, -0.09, -0.21]
const SKILL_PILLS = [-0.6, -0.18, 0.24, 0.64]
const FOOTER_RULES = [-0.76, -0.88]

export function BuilderCoreDocument({
  active,
  paperColor,
  lineDark,
  lineMuted,
  atsRingRef,
  beamRef,
  beamGlowRef,
  haloTex,
}) {
  return (
    <>
      <mesh position={[0, 0, 0.025]}>
        <boxGeometry args={[2.06, 2.78, 0.055]} />
        <meshStandardMaterial color={paperColor} roughness={0.44} metalness={0.03} />
      </mesh>

      <mesh position={[-0.22, 1.12, 0.065]}>
        <boxGeometry args={[1.28, 0.11, 0.02]} />
        <meshStandardMaterial
          color="#7f9b72"
          emissive="#7f9b72"
          emissiveIntensity={active ? 0.5 : 0.15}
          roughness={0.35}
        />
      </mesh>

      <group position={[0.68, 1.07, 0.07]}>
        <mesh ref={atsRingRef}>
          <torusGeometry args={[0.16, 0.022, 10, 36, Math.PI * 1.65]} />
          <meshStandardMaterial
            color="#c8a45d"
            emissive="#c8a45d"
            emissiveIntensity={active ? 0.9 : 0.4}
            metalness={0.6}
            roughness={0.25}
          />
        </mesh>
        <Text position={[0, 0, 0.01]} fontSize={0.075} anchorX="center" anchorY="middle" color={lineDark}>
          98
        </Text>
      </group>

      <mesh position={[-0.26, 0.9, 0.062]}>
        <boxGeometry args={[1.18, 0.055, 0.015]} />
        <meshBasicMaterial color={lineDark} transparent opacity={0.82} />
      </mesh>
      <mesh position={[-0.38, 0.78, 0.062]}>
        <boxGeometry args={[0.94, 0.026, 0.012]} />
        <meshBasicMaterial color={lineMuted} transparent opacity={0.68} />
      </mesh>

      <mesh position={[-0.56, 0.56, 0.062]}>
        <boxGeometry args={[0.58, 0.03, 0.012]} />
        <meshStandardMaterial color="#c8a45d" emissive="#c8a45d" emissiveIntensity={0.25} />
      </mesh>
      {EXPERIENCE_BARS.map((y, index) => (
        <mesh key={y} position={[index % 3 === 2 ? -0.14 : -0.02, y, 0.062]}>
          <boxGeometry args={[index % 3 === 0 ? 1.56 : index % 3 === 1 ? 1.42 : 1.18, 0.03, 0.012]} />
          <meshBasicMaterial color={lineDark} transparent opacity={index % 3 === 0 ? 0.65 : 0.38} />
        </mesh>
      ))}

      <mesh position={[-0.56, -0.4, 0.062]}>
        <boxGeometry args={[0.58, 0.03, 0.012]} />
        <meshStandardMaterial color="#7f9b72" emissive="#7f9b72" emissiveIntensity={0.25} />
      </mesh>
      {SKILL_PILLS.map((x, idx) => (
        <mesh key={x} position={[x, -0.56, 0.064]}>
          <boxGeometry args={[0.34, 0.11, 0.018]} />
          <meshStandardMaterial color={idx % 2 === 0 ? '#d8e3da' : '#e6d8b9'} roughness={0.45} />
        </mesh>
      ))}

      {FOOTER_RULES.map((y, idx) => (
        <mesh key={y} position={[-0.1, y, 0.062]}>
          <boxGeometry args={[idx === 0 ? 1.48 : 1.05, 0.026, 0.012]} />
          <meshBasicMaterial color={lineDark} transparent opacity={0.42} />
        </mesh>
      ))}

      <group ref={beamRef} position={[0, 0.2, 0.11]}>
        <mesh>
          <boxGeometry args={[2.12, 0.024, 0.02]} />
          <meshStandardMaterial
            color="#c8a45d"
            emissive="#c8a45d"
            emissiveIntensity={active ? 1.8 : 1.1}
            transparent
            opacity={0.95}
          />
        </mesh>
        <mesh position={[0, 0, -0.01]}>
          <planeGeometry args={[2.12, 0.42]} />
          <meshBasicMaterial
            ref={beamGlowRef}
            map={haloTex}
            transparent
            opacity={0.45}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      </group>

      <Text position={[-0.82, -1.16, 0.075]} fontSize={0.095} anchorX="left" color={lineDark}>
        AI Resume Engine
      </Text>
      <Text position={[0.82, -1.16, 0.075]} fontSize={0.07} anchorX="right" color="#7f9b72">
        ATS READY
      </Text>
    </>
  )
}
