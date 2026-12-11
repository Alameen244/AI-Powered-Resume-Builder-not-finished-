import Box from '@mui/material/Box'

export function BuilderHeader({
  viewMode,
  mode = 'dark',
  onToggleMode,
  onNavigateHome,
  onChangeViewMode,
  onOpenHistory,
  onFillSample,
  onReset,
}) {
  const modeLabel = mode === 'light' ? 'Light' : 'Dark'

  return (
    <Box component="header" className="builder-header">
      <Box className="builder-header__brand">
        <button
          className="builder-btn builder-btn--ghost builder-back-btn"
          type="button"
          onClick={onNavigateHome}
          aria-label="Back to home page"
        >
          ←
        </button>
        <div className="left-header">
          <span className="builder-header__title">Resume Studio</span>
          <span className="builder-header__badge">
            {viewMode === 'preview' ? 'Live A4 Preview' : 'Interactive Form'}
          </span>
        </div>
      </Box>

      <Box className="builder-header__actions">
        <Box className="builder-mode-switch" role="group" aria-label="Builder View Mode">
          <button
            className={`builder-btn builder-mode-btn ${viewMode === 'form' ? 'builder-btn--primary' : 'builder-btn--ghost'}`}
            type="button"
            onClick={() => onChangeViewMode('form')}
          >
            📝 Form Editor
          </button>
          <button
            className={`builder-btn builder-mode-btn ${viewMode === 'preview' ? 'builder-btn--primary' : 'builder-btn--ghost'}`}
            type="button"
            onClick={() => onChangeViewMode('preview')}
          >
            📄 Live Preview
          </button>
        </Box>

        <button className="builder-btn" type="button" onClick={onOpenHistory}>
          📜 History
        </button>
        <button className="builder-btn" type="button" onClick={onFillSample}>
          ✨ Fill Sample Data
        </button>
        <button className="builder-btn builder-btn--ghost" type="button" onClick={onReset}>
          Reset
        </button>
      </Box>

      {onToggleMode && (
        <button
          className="theme-toggle builder-theme-toggle"
          type="button"
          onClick={onToggleMode}
          aria-label={`Current color theme: ${modeLabel}. Switch color theme`}
        >
          <span>{modeLabel}</span>
          <i aria-hidden="true" />
        </button>
      )}
    </Box>
  )
}
