import { useEffect } from 'react'
import gsap from 'gsap'

export function useInitialHeroAnimation(disabled = false, ready = false) {
  useEffect(() => {
    if (disabled) return undefined
    const hero = document.querySelector('.hero-section')
    if (!hero) return undefined

    if (!ready) {
      gsap.set(hero, { opacity: 0 })
      return undefined
    }

    const mm = gsap.matchMedia()
    mm.add(
      {
        isDesktop: '(min-width: 901px)',
        isMobile: '(max-width: 900px)',
      },
      (context) => {
        const { isMobile } = context.conditions
        const eyebrow = hero.querySelector('.eyebrow')
        const heading = hero.querySelector('h1')
        const lede = hero.querySelector('.hero-lede')
        const cta = hero.querySelector('.magnetic-button')
        const asideChips = hero.querySelectorAll('.hero-aside span')
        const scrollCue = hero.querySelector('.hero-scroll-cue')

        const timeline = gsap.timeline({ defaults: { ease: 'expo.out' } })

        timeline
          .set(hero, { opacity: 1 })
          .fromTo(
            eyebrow,
            { y: 16, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.7, clearProps: 'transform' },
            0.05,
          )
          .fromTo(
            heading,
            {
              y: isMobile ? 26 : 42,
              opacity: 0,
              filter: isMobile ? 'blur(6px)' : 'blur(10px)',
            },
            {
              y: 0,
              opacity: 1,
              filter: 'blur(0px)',
              duration: isMobile ? 0.95 : 1.15,
              clearProps: 'transform,filter',
            },
            0.14,
          )
          .fromTo(
            lede,
            { y: 20, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.85, clearProps: 'transform' },
            0.34,
          )
          .fromTo(
            cta,
            { y: 18, scale: 0.94, opacity: 0 },
            { y: 0, scale: 1, opacity: 1, duration: 0.85, clearProps: 'transform' },
            0.46,
          )
          .fromTo(
            asideChips,
            { x: isMobile ? 0 : 28, y: isMobile ? 16 : 0, opacity: 0 },
            {
              x: 0,
              y: 0,
              opacity: 1,
              duration: 0.78,
              stagger: 0.08,
              clearProps: 'transform',
            },
            0.48,
          )

        if (scrollCue) {
          timeline.fromTo(
            scrollCue,
            { scaleY: 0, opacity: 0 },
            { scaleY: 1, opacity: 1, duration: 0.8, clearProps: 'transform' },
            0.66,
          )
        }
      },
    )

    return () => mm.revert()
  }, [disabled, ready])
}
