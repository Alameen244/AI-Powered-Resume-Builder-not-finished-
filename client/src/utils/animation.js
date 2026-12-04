export const cameraPath = [
  { progress: 0, position: [0.35, 0.85, 8.8], lookAt: [0, -0.05, -1.8] },
  { progress: 0.18, position: [-3.5, 1.35, 5.1], lookAt: [-4.1, 0.95, -2.6] },
  { progress: 0.38, position: [-0.2, 0.25, 4.2], lookAt: [0.4, -0.25, -3.4] },
  { progress: 0.56, position: [1.65, 0.45, 4.4], lookAt: [1.2, -0.15, -3.1] },
  { progress: 0.74, position: [3.4, 1.35, 4.6], lookAt: [3.8, 0.9, -1.8] },
  { progress: 0.9, position: [0.6, 1.85, 7.6], lookAt: [0, 0.15, -2.5] },
  { progress: 1, position: [0, 2.25, 9.6], lookAt: [0, 0.15, -3.1] },
]

export const lerpArray = (from, to, t) => from.map((value, index) => value + (to[index] - value) * t)

const smoothstep = (t) => t * t * (3 - 2 * t)

export const sampleCameraPath = (progress) => {
  const clampedProgress = Math.min(1, Math.max(0, progress))
  const nextIndex = cameraPath.findIndex((point) => point.progress >= clampedProgress)
  const next = cameraPath[nextIndex === -1 ? cameraPath.length - 1 : Math.max(1, nextIndex)]
  const previous = cameraPath[Math.max(0, cameraPath.indexOf(next) - 1)]
  const span = next.progress - previous.progress || 1
  const localT = smoothstep(Math.min(1, Math.max(0, (clampedProgress - previous.progress) / span)))

  return {
    position: lerpArray(previous.position, next.position, localT),
    lookAt: lerpArray(previous.lookAt, next.lookAt, localT),
  }
}
