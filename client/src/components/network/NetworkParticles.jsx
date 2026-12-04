import { useFrame, useThree } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'

const VERT = `
  attribute float aPhase;
  attribute vec3 aColor;
  uniform float uTime;
  uniform vec2 uPointer;
  uniform float uPointScale;
  varying vec3 vColor;
  void main() {
    vColor = aColor;
    vec3 pos = position;
    pos.x += sin(uTime * 0.28 + aPhase) * 0.22 + uPointer.x * 0.28;
    pos.y += cos(uTime * 0.24 + aPhase * 1.3) * 0.18 + uPointer.y * 0.2;
    pos.z += sin(uTime * 0.18 + aPhase * 0.7) * 0.14;
    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    gl_PointSize = clamp((18.0 / -mvPos.z) * uPointScale, 2.0, 9.0);
    gl_Position = projectionMatrix * mvPos;
  }
`

const FRAG = `
  uniform float uOpacity;
  varying vec3 vColor;
  void main() {
    float d = length(gl_PointCoord - vec2(0.5));
    if (d > 0.5) discard;
    float alpha = smoothstep(0.5, 0.08, d) * uOpacity;
    gl_FragColor = vec4(vColor, alpha);
  }
`

export function NetworkParticles({ mode = 'dark', reducedMotion = false, pointerRef }) {
  const materialRef = useRef(null)
  const { size, gl } = useThree()
  const isLight = mode === 'light'
  const count = size.width < 768 ? 64 : 130

  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry()
    const positions = new Float32Array(count * 3)
    const colors = new Float32Array(count * 3)
    const phases = new Float32Array(count)

    const brass = new THREE.Color('#c8a45d')
    const moss = new THREE.Color('#7f9b72')
    const cream = new THREE.Color(isLight ? '#343b2d' : '#f4efe6')

    for (let i = 0; i < count; i++) {
      const s1 = Math.sin(i * 12.9898 + 1.23) * 43758.5453
      const s2 = Math.sin(i * 78.233 + 4.56) * 43758.5453
      const s3 = Math.sin(i * 39.425 + 7.89) * 43758.5453
      const r1 = s1 - Math.floor(s1)
      const r2 = s2 - Math.floor(s2)
      const r3 = s3 - Math.floor(s3)

      positions[i * 3] = (r1 - 0.5) * 18
      positions[i * 3 + 1] = (r2 - 0.5) * 9.5
      positions[i * 3 + 2] = -9.5 + r3 * 11.5
      phases[i] = r1 * Math.PI * 2

      const tint = i % 5 === 0 ? brass : i % 3 === 0 ? moss : cream
      colors[i * 3] = tint.r
      colors[i * 3 + 1] = tint.g
      colors[i * 3 + 2] = tint.b
    }

    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    geo.setAttribute('aColor', new THREE.BufferAttribute(colors, 3))
    geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1))
    return geo
  }, [count, isLight])

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uOpacity: { value: isLight ? 0.42 : 0.62 },
      uPointScale: { value: Math.min(gl.getPixelRatio(), 1.5) },
    }),
    [gl, isLight],
  )

  useFrame((state) => {
    if (!materialRef.current || reducedMotion) return
    materialRef.current.uniforms.uTime.value = state.clock.elapsedTime
    materialRef.current.uniforms.uPointer.value.set(
      pointerRef?.current?.x || 0,
      pointerRef?.current?.y || 0,
    )
  })

  return (
    <points geometry={geometry}>
      <shaderMaterial
        ref={materialRef}
        vertexShader={VERT}
        fragmentShader={FRAG}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={isLight ? THREE.NormalBlending : THREE.AdditiveBlending}
      />
    </points>
  )
}
