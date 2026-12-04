import Stack from '@mui/material/Stack'

export function BuilderFooter({
  activeTab,
  tabs,
  isGenerating,
  onNavigateHome,
  onSelectTab,
  onPreview,
  onGenerateAI,
}) {
  const curIdx = tabs.findIndex((t) => t.id === activeTab)

  return (
    <Stack
      component="footer"
      className="form-footer"
      direction={{ xs: 'column', md: 'row' }}
      spacing={{ xs: 1.5, md: 2 }}
      sx={{ alignItems: { xs: 'stretch', md: 'center' }, justifyContent: 'space-between' }}
    >
      <div className="form-footer__left">
        {activeTab !== 'personal' ? (
          <button
            className="builder-btn"
            type="button"
            onClick={() => {
              if (curIdx > 0) onSelectTab(tabs[curIdx - 1].id)
            }}
          >
            ← Previous Section
          </button>
        ) : (
          <button
            className="builder-btn builder-btn--ghost"
            type="button"
            onClick={onNavigateHome}
          >
            ← Back to Home
          </button>
        )}
      </div>

      <div className="form-footer__right">
        <button className="builder-btn" type="button" onClick={onPreview}>
          📄 Preview Resume
        </button>

        {activeTab !== 'target' ? (
          <button
            className="builder-btn builder-btn--primary"
            type="button"
            onClick={() => {
              if (curIdx < tabs.length - 1) onSelectTab(tabs[curIdx + 1].id)
            }}
          >
            Next Section →
          </button>
        ) : (
          <button
            className="builder-btn builder-btn--primary"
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
        )}
      </div>
    </Stack>
  )
}
