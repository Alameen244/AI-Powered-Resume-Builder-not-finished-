const rowA = ['ATS Scan', 'AI Rewrite', 'Cover Letter', 'LinkedIn Import', 'Tone Match']
const rowB = ['Role Targeting', 'PDF Export', 'Coach Chat', 'Template Swap']

export function TechnologySection() {
  return (
    <section className="section tech-section" id="tech" data-chapter="06" aria-labelledby="tech-title">
      <div className="section-heading">
        <p className="eyebrow">Resume intelligence</p>
        <h2 id="tech-title"><span className="heading-glass-text">Every control exists to make the resume sharper.</span></h2>
      </div>
      <div className="tech-orbit" role="list">
        <div className="tech-orbit__row tech-orbit__row--a" data-dir="1">
          {rowA.map((tech, index) => (
            <span key={tech} role="listitem" style={{ '--i': index }}>
              {tech}
            </span>
          ))}
        </div>
        <div className="tech-orbit__row tech-orbit__row--b" data-dir="-1">
          {rowB.map((tech, index) => (
            <span key={tech} role="listitem" style={{ '--i': index + rowA.length }}>
              {tech}
            </span>
          ))}
        </div>
      </div>
    </section>
  )
}
