import { useEffect, useState } from 'react'

const coachNotes = [
  'Rewrite weak bullet into outcome-driven language',
  'Add target-role keywords without stuffing',
  'Compress summary to 3 direct lines',
  'Check ATS parsing before export',
]

export function AiSupportSection() {
  const [selectedIndex, setSelectedIndex] = useState(0)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    if (
      paused ||
      typeof window === 'undefined' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return undefined
    }

    const timer = window.setInterval(() => {
      setSelectedIndex((prev) => (prev + 1) % coachNotes.length)
    }, 3600)

    return () => window.clearInterval(timer)
  }, [paused])

  return (
    <section
      className="section ai-support-section"
      id="support"
      data-chapter="05"
      aria-labelledby="support-title"
    >
      <div className="section-heading">
        <p className="eyebrow">AI support</p>
        <h2 id="support-title"><span className="heading-glass-text">A resume coach watches the document while you build.</span></h2>
      </div>
      <div
        className="coach-console"
        data-coach-step={selectedIndex}
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocusCapture={() => setPaused(true)}
        onBlurCapture={() => setPaused(false)}
      >
        <div
          className="coach-document"
          data-coach-step={selectedIndex}
          aria-label="Resume document preview"
        >
          <div className="coach-document__focus" aria-hidden="true" />
          <span />
          <strong>Senior Frontend Engineer</strong>
          <p>Built interactive hiring products with React, design systems, and measurable conversion gains.</p>
          <i />
          <i />
          <i />
        </div>
        <div className="coach-feed" aria-label="AI coach suggestions">
          {coachNotes.map((note, index) => (
            <button
              key={note}
              type="button"
              className={selectedIndex === index ? 'is-active' : undefined}
              style={{ '--delay': `${index * 90}ms` }}
              onClick={() => setSelectedIndex(index)}
              onMouseEnter={() => setSelectedIndex(index)}
            >
              <span>{note}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}
