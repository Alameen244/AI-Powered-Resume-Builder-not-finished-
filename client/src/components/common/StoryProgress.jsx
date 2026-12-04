import { useEffect, useRef, useState } from 'react'

const CHAPTERS = [
  { id: 'top', num: '01', label: 'Signal' },
  { id: 'story', num: '02', label: 'Map' },
  { id: 'templates', num: '03', label: 'Templates' },
  { id: 'ai', num: '04', label: 'Flow' },
  { id: 'support', num: '05', label: 'Coach' },
  { id: 'tech', num: '06', label: 'Stack' },
  { id: 'launch', num: '07', label: 'Launch' },
]

export function StoryProgress({ reducedMotion }) {
  const [activeId, setActiveId] = useState('top')
  const railRef = useRef(null)

  useEffect(() => {
    const sections = CHAPTERS.map((ch) => document.getElementById(ch.id)).filter(Boolean)
    if (!sections.length) return undefined

    let raf = 0
    const syncState = () => {
      raf = 0
      const vh = window.innerHeight
      const docHeight = document.documentElement.scrollHeight
      const scrollable = Math.max(1, docHeight - vh)
      const progress = Math.min(1, Math.max(0, window.scrollY / scrollable))

      const rail = railRef.current
      if (rail) {
        rail.style.setProperty('--story-p', progress.toFixed(4))
      }

      // If scrolled to the very bottom, activate the final Launch chapter
      if (window.scrollY + vh >= docHeight - 28) {
        setActiveId((prev) => (prev === 'launch' ? prev : 'launch'))
        return
      }

      const thresholdY = vh * 0.46
      let currentId = sections[0].id
      for (let i = 0; i < sections.length; i++) {
        const rect = sections[i].getBoundingClientRect()
        if (rect.top <= thresholdY) {
          currentId = sections[i].id
        } else {
          break
        }
      }

      setActiveId((prev) => (prev === currentId ? prev : currentId))
    }

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(syncState)
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })
    syncState()

    return () => {
      if (raf) cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [reducedMotion])

  const activeIndex = Math.max(
    0,
    CHAPTERS.findIndex((ch) => ch.id === activeId),
  )

  return (
    <aside className="story-rail" ref={railRef} aria-label="Story chapters">
      <div className="story-rail__counter" aria-hidden="true">
        <span>{String(activeIndex + 1).padStart(2, '0')}</span>
        <i>/</i>
        <span>07</span>
      </div>
      <div className="story-rail__track" aria-hidden="true">
        <span className="story-rail__fill" />
      </div>
      <nav className="story-rail__dots">
        {CHAPTERS.map((chapter) => (
          <a
            key={chapter.id}
            href={`#${chapter.id}`}
            className={`story-rail__item ${activeId === chapter.id ? 'is-active' : ''}`}
            aria-label={`Jump to chapter ${chapter.num}: ${chapter.label}`}
            aria-current={activeId === chapter.id ? 'step' : undefined}
          >
            <span className="story-rail__label">{chapter.label}</span>
            <i />
          </a>
        ))}
      </nav>
    </aside>
  )
}
