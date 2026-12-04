import { FormTextarea } from '../FormTextarea.jsx'
import { AIGenerationStatus } from '../AIGenerationStatus.jsx'

export function TargetJobSection({
  jobDescription,
  onChangeJobDescription,
  formData,
  isValidated,
  onGenerateAI,
  isGenerating,
  generationProgress,
  generationError,
  generatedData,
}) {
  return (
    <div className="form-card-outer">
      <div className="form-card-inner">
        <div className="form-section-header">
          <h2>5. Target Job Description & Review</h2>
          <p>
            Optionally provide a job description for keyword alignment, then generate
            your ATS-optimized professional resume.
          </p>
        </div>

        <div className="input-grid">
          <FormTextarea
            label="Target Job Description (Optional for Keyword Tailoring)"
            rows={5}
            placeholder="Paste the target job description or role requirements here. The AI will emphasize matching industry keywords and skills without fabricating information."
            value={jobDescription}
            onChange={onChangeJobDescription}
            fullWidth
          />
        </div>

        {/* AI Action Box */}
        <div className="ai-enhance-box">
          <div className="ai-enhance-box__header">
            <div className="ai-enhance-box__copy">
              <h3>AI Resume Enhancement</h3>
              <p>
                Rewrites bullet points with strong action verbs, polishes your professional summary, and optimizes phrasing for ATS systems.
              </p>
            </div>
            <button
              className="builder-btn builder-btn--primary ai-enhance-box__cta"
              type="button"
              disabled={isGenerating}
              onClick={onGenerateAI}
              style={{
                opacity: isGenerating ? 0.65 : 1,
                cursor: isGenerating ? 'not-allowed' : 'pointer',
              }}
            >
              {isGenerating ? '⏳ Generating Your Resume...' : '✨ Generate Your Resume'}
            </button>
          </div>

          {/* AI Generation Progress, Error, or Success Card */}
          <AIGenerationStatus
            isLoading={isGenerating}
            progressMessage={generationProgress}
            error={generationError}
            onRetry={onGenerateAI}
            generatedData={generatedData}
          />
        </div>

        {/* Readiness Overview */}
        <div className="readiness-card">
          <h4>Input Verification Checklist</h4>
          <p className="readiness-card__status">
            {isValidated ? (
              <span style={{ color: '#7f9b72', fontWeight: 600 }}>
                ✓ All mandatory fields are satisfied. Ready for AI generation and Live Preview.
              </span>
            ) : (
              'Click "Validate Form & Review" below or generate directly to verify required fields.'
            )}
          </p>
          <div className="readiness-grid">
            <div>
              <strong>Candidate:</strong> {formData.personal.fullName || '—'}
            </div>
            <div>
              <strong>Template:</strong> {formData.template}
            </div>
            <div>
              <strong>Education:</strong> {formData.education.length} {formData.education.length === 1 ? 'entry' : 'entries'}
            </div>
            <div>
              <strong>Experience:</strong> {formData.experience.length} {formData.experience.length === 1 ? 'role' : 'roles'}
            </div>
            <div>
              <strong>Projects:</strong> {formData.projects.length} {formData.projects.length === 1 ? 'project' : 'projects'}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
