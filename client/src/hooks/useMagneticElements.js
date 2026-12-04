import { useEffect } from 'react'
import gsap from 'gsap'

const MAGNETIC_SELECTOR = '.magnetic-button, .nav-links a, .theme-toggle'
const SPOTLIGHT_SELECTOR =
  '.story-panel, .story-columns article, .resume-card, .project-piece, .coach-feed button, .hero-aside span, .tech-orbit span'

export function useMagneticElements(disabled = false, ready = false) {
  useEffect(() => {
    if (disabled || !ready || window.matchMedia('(pointer: coarse)').matches) {
      return undefined
    }

    const elements = gsap.utils.toArray(MAGNETIC_SELECTOR)
    const cleanups = elements.map((element) => {
      const strength = element.classList.contains('magnetic-button') ? 0.34 : 0.18
      let cachedRect = null

      const enter = (event) => {
        cachedRect = element.getBoundingClientRect()
        const x = event.clientX - cachedRect.left - cachedRect.width / 2
        const y = event.clientY - cachedRect.top - cachedRect.height / 2
        gsap.to(element, {
          x: x * strength,
          y: y * strength,
          scale: 1.035,
          duration: 0.36,
          ease: 'expo.out',
          overwrite: 'auto',
        })
      }

      const move = (event) => {
        if (!cachedRect) cachedRect = element.getBoundingClientRect()
        const x = event.clientX - cachedRect.left - cachedRect.width / 2
        const y = event.clientY - cachedRect.top - cachedRect.height / 2
        gsap.to(element, {
          x: x * strength,
          y: y * strength,
          scale: 1.035,
          duration: 0.32,
          ease: 'power3.out',
          overwrite: 'auto',
        })
      }

      const leave = () => {
        cachedRect = null
        gsap.to(element, {
          x: 0,
          y: 0,
          scale: 1,
          duration: 0.72,
          ease: 'elastic.out(1, 0.45)',
          overwrite: 'auto',
        })
      }

      element.addEventListener('pointerenter', enter)
      element.addEventListener('pointermove', move, { passive: true })
      element.addEventListener('pointerleave', leave)

      return () => {
        element.removeEventListener('pointerenter', enter)
        element.removeEventListener('pointermove', move)
        element.removeEventListener('pointerleave', leave)
      }
    })

    // Delegated rAF-throttled cursor spotlight & subtle 3D card tilt
    const spotlightEls = gsap.utils.toArray(SPOTLIGHT_SELECTOR)
    let activeSpot = null
    let spotRect = null
    let latestX = 0
    let latestY = 0
    let rafId = 0

    const paintSpot = () => {
      rafId = 0
      if (!activeSpot || !spotRect) return
      const x = latestX - spotRect.left
      const y = latestY - spotRect.top
      activeSpot.style.setProperty('--hx', `${x.toFixed(1)}px`)
      activeSpot.style.setProperty('--hy', `${y.toFixed(1)}px`)

      if (activeSpot.classList.contains('resume-card')) {
        const nx = (x / Math.max(1, spotRect.width) - 0.5) * 2
        const ny = (y / Math.max(1, spotRect.height) - 0.5) * 2
        activeSpot.style.setProperty('--rx', `${(-ny * 4.5).toFixed(2)}deg`)
        activeSpot.style.setProperty('--ry', `${(nx * 5.2).toFixed(2)}deg`)
      }
    }

    const spotCleanups = spotlightEls.map((el) => {
      const onEnter = (event) => {
        activeSpot = el
        spotRect = el.getBoundingClientRect()
        latestX = event.clientX
        latestY = event.clientY
        if (!rafId) rafId = requestAnimationFrame(paintSpot)
      }
      const onMove = (event) => {
        if (activeSpot !== el) {
          activeSpot = el
          spotRect = el.getBoundingClientRect()
        }
        latestX = event.clientX
        latestY = event.clientY
        if (!rafId) rafId = requestAnimationFrame(paintSpot)
      }
      const onLeave = () => {
        if (el.classList.contains('resume-card')) {
          el.style.setProperty('--rx', '0deg')
          el.style.setProperty('--ry', '0deg')
        }
        if (activeSpot === el) {
          activeSpot = null
          spotRect = null
        }
      }

      el.addEventListener('pointerenter', onEnter)
      el.addEventListener('pointermove', onMove, { passive: true })
      el.addEventListener('pointerleave', onLeave)

      return () => {
        el.removeEventListener('pointerenter', onEnter)
        el.removeEventListener('pointermove', onMove)
        el.removeEventListener('pointerleave', onLeave)
      }
    })

    return () => {
      if (rafId) cancelAnimationFrame(rafId)
      cleanups.forEach((cleanup) => cleanup())
      spotCleanups.forEach((cleanup) => cleanup())
      gsap.killTweensOf(elements)
      gsap.set(elements, { clearProps: 'transform' })
    }
  }, [disabled, ready])
}
