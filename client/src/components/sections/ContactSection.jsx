import { MagneticButton } from '../common/MagneticButton.jsx'

export function ContactSection() {
  return (
    <section className="section contact-section" id="launch" data-chapter="07" aria-labelledby="contact-title">
      <div className="contact-horizon" aria-hidden="true">
        <span />
      </div>
      <p className="eyebrow">Launch</p>
      <h2 id="contact-title"><span className="heading-glass-text">Create the resume, tailor it, export it, send it.</span></h2>
      <p>
        Start with a template or a blank page. The AI assistant keeps refining until your resume is clear, searchable, and ready for the role.
      </p>
      <MagneticButton href="#top">Start building your resume</MagneticButton>
    </section>
  )
}
