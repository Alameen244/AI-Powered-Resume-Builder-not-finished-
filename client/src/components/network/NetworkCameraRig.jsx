import { useFrame, useThree } from '@react-three/fiber'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { sampleCameraPath } from '../../utils/animation.js'

gsap.registerPlugin(ScrollTrigger)

export function NetworkCameraRig({ focusedNode, reducedMotion, pointerRef }) {
  const { camera, size } = useThree()
  const progress = useRef(0)
  const target = useRef(new THREE.Vector3())
  const goalPos = useRef(new THREE.Vector3())
  const goalLook = useRef(new THREE.Vector3())

  useEffect(() => {
    const trigger = ScrollTrigger.create({
      start: 0,
      end: () => Math.max(1, document.body.scrollHeight - window.innerHeight),
      scrub: 0.75,
      onUpdate: (self) => {
        progress.current = self.progress
      },
    })
    return () => trigger.kill()
  }, [])

  useFrame((_, delta) => {
    const sampled = sampleCameraPath(reducedMotion ? Math.min(progress.current, 0.35) : progress.current)
    const px = reducedMotion ? 0 : pointerRef?.current?.x || 0
    const py = reducedMotion ? 0 : pointerRef?.current?.y || 0
    const aspect = size.width / Math.max(1, size.height)
    const zPullback = aspect < 1 ? (1 - aspect) * 3.8 : 0

    goalPos.current.set(
      sampled.position[0] + px * 0.42,
      sampled.position[1] + py * 0.24,
      sampled.position[2] + zPullback - (focusedNode ? 0.9 : 0),
    )
    goalLook.current.set(
      sampled.lookAt[0] + px * 0.14,
      sampled.lookAt[1] + py * 0.08,
      sampled.lookAt[2],
    )

    const k = reducedMotion ? 1 : 1 - Math.exp(-delta * 4.2)
    camera.position.lerp(goalPos.current, k)
    target.current.lerp(goalLook.current, k)
    camera.lookAt(target.current)
  })

  return null
}
