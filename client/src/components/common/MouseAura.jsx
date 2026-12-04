import { useEffect, useRef } from 'react'

const lerp = (a, b, n) => (1 - n) * a + n * b
const clamp = (v, min, max) => Math.max(min, Math.min(max, v))
const dist = (dx, dy) => Math.hypot(dx, dy)

const ACTION_SELECTOR = 'a, button, .magnetic-button, .story-rail__item'
const CARD_SELECTOR = '.resume-card, .project-piece, .story-panel, .product-visual, .coach-document, .tech-orbit span, .hero-aside span'

export function MouseAura({ reducedMotion }) {
  const rootRef = useRef(null)
  const ringRef = useRef(null)
  const dotRef = useRef(null)

  useEffect(() => {
    if (
      reducedMotion ||
      window.innerWidth < 1024 ||
      window.matchMedia('(hover: none), (pointer: coarse)').matches
    ) {
      return undefined
    }

    const root = rootRef.current
    const ring = ringRef.current
    const dot = dotRef.current
    if (!root || !ring || !dot) return undefined

    let frame = 0
    let seeded = false
    let visible = false
    let mouseX = -999
    let mouseY = -999
    let cx = -999
    let cy = -999
    let dotX = -999
    let dotY = -999
    let lastX = -999
    let lastY = -999
    let smoothAngle = 0
    let smoothStretch = 1

    const animate = () => {
      frame = 0

      cx = lerp(cx, mouseX, 0.18)
      cy = lerp(cy, mouseY, 0.18)
      dotX = lerp(dotX, mouseX, 0.44)
      dotY = lerp(dotY, mouseY, 0.44)

      const dx = mouseX - lastX
      const dy = mouseY - lastY
      lastX = mouseX
      lastY = mouseY

      const clampedDist = clamp(dist(dx, dy), 0, 44)
      const targetStretch = 1 + clampedDist / 52
      smoothStretch = lerp(smoothStretch, targetStretch, 0.28)

      if (clampedDist > 0.6) {
        const targetAngle = Math.atan2(dy, dx) * (180 / Math.PI)
        // Shortest-arc interpolation prevents 180->-180 spin snaps
        let diff = ((targetAngle - smoothAngle + 540) % 360) - 180
        smoothAngle += diff * 0.35
      }

      const scaleY = 1 / (smoothStretch * 0.42 + 0.58)

      root.style.transform = `translate3d(${cx.toFixed(2)}px, ${cy.toFixed(2)}px, 0)`
      ring.style.transform = `rotate(${smoothAngle.toFixed(1)}deg) scaleX(${smoothStretch.toFixed(3)}) scaleY(${scaleY.toFixed(3)})`
      dot.style.transform = `translate3d(${(dotX - cx).toFixed(2)}px, ${(dotY - cy).toFixed(2)}px, 0)`

      const settled =
        Math.abs(mouseX - cx) < 0.08 &&
        Math.abs(mouseY - cy) < 0.08 &&
        Math.abs(mouseX - dotX) < 0.08 &&
        Math.abs(mouseY - dotY) < 0.08 &&
        Math.abs(smoothStretch - 1) < 0.002

      if (!settled && visible) {
        frame = requestAnimationFrame(animate)
      }
    }

    const startLoop = () => {
      if (!frame) frame = requestAnimationFrame(animate)
    }

    const handleMove = (event) => {
      mouseX = event.clientX
      mouseY = event.clientY

      if (!seeded) {
        cx = mouseX
        cy = mouseY
        dotX = mouseX
        dotY = mouseY
        lastX = mouseX
        lastY = mouseY
        seeded = true
      }

      if (!visible) {
        visible = true
        root.classList.add('is-visible')
      }

      startLoop()
    }

    const handleOver = (event) => {
      if (!(event.target instanceof Element)) return
      const isAction = Boolean(event.target.closest(ACTION_SELECTOR))
      const isCard = !isAction && Boolean(event.target.closest(CARD_SELECTOR))
      root.classList.toggle('is-action', isAction)
      root.classList.toggle('is-card', isCard)
    }

    const handleDown = () => root.classList.add('is-pressed')
    const handleUp = () => root.classList.remove('is-pressed')
    const handleLeave = () => {
      visible = false
      root.classList.remove('is-visible', 'is-action', 'is-card', 'is-pressed')
    }

    window.addEventListener('pointermove', handleMove, { passive: true })
    document.addEventListener('pointerover', handleOver, { passive: true })
    window.addEventListener('pointerdown', handleDown, { passive: true })
    window.addEventListener('pointerup', handleUp, { passive: true })
    document.documentElement.addEventListener('mouseleave', handleLeave)

    return () => {
      if (frame) cancelAnimationFrame(frame)
      window.removeEventListener('pointermove', handleMove)
      document.removeEventListener('pointerover', handleOver)
      window.removeEventListener('pointerdown', handleDown)
      window.removeEventListener('pointerup', handleUp)
      document.documentElement.removeEventListener('mouseleave', handleLeave)
    }
  }, [reducedMotion])

  if (reducedMotion) return null

  return (
    <div className="mouse-aura" ref={rootRef} aria-hidden="true">
      <div className="mouse-aura__halo" />
      <div className="mouse-aura__ring" ref={ringRef}>
        <i />
      </div>
      <div className="mouse-aura__dot" ref={dotRef} />
    </div>
  )
}
