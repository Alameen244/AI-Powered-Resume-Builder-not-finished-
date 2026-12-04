import { resumeTemplates } from '../../data/resumeTemplates.js'

export function ResumeExplorer() {
  return (
    <section className="section resume-section" id="templates" data-chapter="03" aria-labelledby="resume-title">
      <div className="section-heading">
        <p className="eyebrow">Template galaxy</p>
        <h2 id="resume-title"><span className="heading-glass-text">Pick a template, then let AI tune it for the job.</span></h2>
      </div>
      <div className="resume-grid">
        {resumeTemplates.map((template) => (
          <article
            className="resume-card"
            key={template.id}
            style={{ '--card-accent': template.accent }}
          >
            <div className="resume-card__inner">
              <div className="resume-card__top">
                <span style={{ background: template.accent }} />
                <div className="resume-card__specimen" aria-hidden="true">
                  <b />
                  <i />
                  <i />
                  <i />
                </div>
              </div>
              <div className="resume-card__tags" aria-label="Template highlights">
                {template.stack.map((tag) => (
                  <em key={tag}>{tag}</em>
                ))}
              </div>
              <h3><span className="heading-glass-text">{template.title}</span></h3>
              <p>{template.role}</p>
              <small>{template.tone}</small>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
