import * as THREE from 'three'

export function createBeamHaloTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 64
  canvas.height = 64
  const ctx = canvas.getContext('2d')
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 0, 64)
    grad.addColorStop(0, 'rgba(200, 164, 93, 0)')
    grad.addColorStop(0.5, 'rgba(200, 164, 93, 0.55)')
    grad.addColorStop(1, 'rgba(200, 164, 93, 0)')
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, 64, 64)
  }
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}
