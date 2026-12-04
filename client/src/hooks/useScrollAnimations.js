import { useEffect } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

export function useScrollAnimations(disabled = false, ready = true) {
  useEffect(() => {
    if (disabled || !ready) return undefined

    const mm = gsap.matchMedia()
    mm.add(
      {
        isDesktop: '(min-width: 901px)',
        isMobile: '(max-width: 900px)',
      },
      (context) => {
        const { isMobile } = context.conditions

        gsap.fromTo(
          '.nav-pill',
          { y: -20, opacity: 0, scale: 0.97 },
          { y: 0, opacity: 1, scale: 1, duration: 0.85, ease: 'expo.out', delay: 0.08 },
        )

        const heroCue = document.querySelector('.hero-scroll-cue')
        if (heroCue) {
          gsap.to(heroCue, {
            opacity: 0,
            y: 12,
            ease: 'none',
            scrollTrigger: {
              trigger: '.hero-section',
              start: 'top top',
              end: '25% top',
              scrub: true,
            },
          })
        }

        const revealOnce = (targets, fromVars, triggerEl, opts = {}) => {
          const list = gsap.utils.toArray(targets)
          if (!list.length) return
          gsap.fromTo(list, fromVars, {
            x: 0,
            y: 0,
            scale: 1,
            scaleX: 1,
            rotateX: 0,
            autoAlpha: 1,
            filter: 'blur(0px)',
            duration: opts.duration ?? 0.9,
            stagger: opts.stagger ?? 0.1,
            ease: 'expo.out',
            clearProps: 'transform,filter',
            scrollTrigger: {
              trigger: triggerEl,
              start: isMobile ? 'top 88%' : opts.start ?? 'top 78%',
              once: true,
            },
          })
        }

        // Story section: blueprint panel + drawn connector bridge + numbered steps
        const storySection = document.querySelector('.story-section')
        if (storySection) {
          revealOnce(
            '.story-panel',
            { x: isMobile ? 0 : -32, y: 26, autoAlpha: 0 },
            storySection,
            { duration: 0.95 },
          )
          revealOnce(
            '.story-bridge span',
            { scaleX: 0, autoAlpha: 0 },
            storySection,
            { duration: 0.9 },
          )
          revealOnce(
            '.story-columns article',
            { x: isMobile ? 0 : 28, y: 22, autoAlpha: 0 },
            storySection,
            { duration: 0.85, stagger: 0.15 },
          )
        }

        // Template explorer: heading + specimen card cascade
        const resumeSection = document.querySelector('.resume-section')
        if (resumeSection) {
          revealOnce(
            '.resume-section .section-heading',
            { y: 28, autoAlpha: 0 },
            resumeSection,
            { duration: 0.85 },
          )
          revealOnce(
            '.resume-card',
            { y: 40, scale: 0.93, autoAlpha: 0 },
            resumeSection,
            { duration: 0.95, stagger: 0.12, start: isMobile ? 'top 86%' : 'top 74%' },
          )
        }

        // Project showcase: cinematic piece reveal + scanner pass + paper counter-parallax
        gsap.utils.toArray('.project-piece').forEach((piece, idx) => {
          revealOnce(
            piece.children,
            { y: 30, scale: 0.97, autoAlpha: 0 },
            piece,
            { duration: 0.9, stagger: 0.12, start: isMobile ? 'top 88%' : 'top 80%' },
          )
          const notes = piece.querySelectorAll('.product-visual__panel > div')
          if (notes.length) {
            revealOnce(
              notes,
              { x: isMobile ? 0 : 22, y: 14, autoAlpha: 0 },
              piece,
              { duration: 0.72, stagger: 0.09, start: isMobile ? 'top 85%' : 'top 76%' },
            )
          }

          if (!isMobile) {
            const paper = piece.querySelector('.product-visual__paper')
            if (paper) {
              gsap.fromTo(
                paper,
                { y: idx % 2 === 0 ? 18 : -14 },
                {
                  y: idx % 2 === 0 ? -18 : 14,
                  ease: 'none',
                  scrollTrigger: {
                    trigger: piece,
                    start: 'top bottom',
                    end: 'bottom top',
                    scrub: 0.9,
                  },
                },
              )
            }
          }
        })

        // AI support section: live document frame + cascading coach notes
        const supportSection = document.querySelector('.ai-support-section')
        if (supportSection) {
          revealOnce(
            '.ai-support-section .section-heading',
            { y: 28, autoAlpha: 0 },
            supportSection,
            { duration: 0.85 },
          )
          revealOnce(
            '.coach-document',
            { y: 34, scale: 0.95, autoAlpha: 0 },
            '.coach-console',
            { duration: 0.95 },
          )
          revealOnce(
            '.coach-feed button',
            { x: isMobile ? 0 : 28, y: 18, autoAlpha: 0 },
            '.coach-console',
            { duration: 0.78, stagger: 0.085 },
          )
        }

        // Technology section: opposing scroll-linked marquee rows on desktop + crisp reveal
        const techSection = document.querySelector('.tech-section')
        if (techSection) {
          revealOnce(
            '.tech-section .section-heading',
            { y: 26, autoAlpha: 0 },
            techSection,
            { duration: 0.85 },
          )
          revealOnce(
            '.tech-orbit span',
            { y: 20, scale: 0.92, autoAlpha: 0 },
            '.tech-orbit',
            { duration: 0.68, stagger: 0.045, start: isMobile ? 'top 90%' : 'top 84%' },
          )

          if (!isMobile) {
            gsap.utils.toArray('.tech-orbit__row').forEach((row) => {
              const dir = Number(row.dataset.dir || 1)
              gsap.fromTo(
                row,
                { x: dir * -26 },
                {
                  x: dir * 26,
                  ease: 'none',
                  scrollTrigger: {
                    trigger: techSection,
                    start: 'top bottom',
                    end: 'bottom top',
                    scrub: 0.85,
                  },
                },
              )
            })
          }
        }

        // Launch / Contact section: horizon line expansion + finale text choreography
        const contactSection = document.querySelector('.contact-section')
        if (contactSection) {
          revealOnce(
            '.contact-horizon span',
            { scaleX: 0, autoAlpha: 0 },
            contactSection,
            { duration: 1.0, start: isMobile ? 'top 92%' : 'top 84%' },
          )
          revealOnce(
            '.contact-section > :not(.contact-horizon)',
            { y: 28, autoAlpha: 0 },
            contactSection,
            { duration: 0.88, stagger: 0.1, start: isMobile ? 'top 90%' : 'top 80%' },
          )
        }

        ScrollTrigger.refresh()
        requestAnimationFrame(() => ScrollTrigger.refresh())
      },
    )

    let resizeTimer
    const handleResize = () => {
      clearTimeout(resizeTimer)
      resizeTimer = setTimeout(() => ScrollTrigger.refresh(), 160)
    }
    window.addEventListener('resize', handleResize, { passive: true })

    return () => {
      clearTimeout(resizeTimer)
      window.removeEventListener('resize', handleResize)
      mm.revert()
    }
  }, [disabled, ready])
}
