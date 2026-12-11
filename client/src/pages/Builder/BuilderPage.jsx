import Box from '@mui/material/Box'
import { BuilderHeader } from '../../components/builder/BuilderHeader.jsx'
import { BuilderFooter } from '../../components/builder/BuilderFooter.jsx'
import { TemplateSelector } from '../../components/builder/TemplateSelector.jsx'
import { LiveResumePreview } from '../../components/preview/LiveResumePreview.jsx'
import { ResumeHistoryModal } from '../../components/history/ResumeHistoryModal.jsx'
import { BUILDER_TABS, useBuilderForm } from './hooks/useBuilderForm.js'
import { BuilderSectionView } from './components/BuilderSectionView.jsx'
import './builder.css'

export default function BuilderPage({ onNavigate, mode = 'dark', onToggleMode }) {
  const builder = useBuilderForm()
  const {
    formData,
    activeTab,
    setActiveTab,
    viewMode,
    switchViewMode,
    showHistory,
    setShowHistory,
    errors,
    isValidated,
    isGenerating,
    generationProgress,
    generationError,
    aiResumeData,
    updateField,
    updateTopLevel,
    handleArrayChange,
    addItem,
    removeItem,
    scrollToForm,
    handleGenerateAI,
    fillSample,
    resetForm,
  } = builder

  return (
    <Box className="builder-shell">
      <BuilderHeader
        viewMode={viewMode}
        mode={mode}
        onToggleMode={onToggleMode}
        onNavigateHome={() => onNavigate('home')}
        onChangeViewMode={switchViewMode}
        onOpenHistory={() => setShowHistory(true)}
        onFillSample={fillSample}
        onReset={resetForm}
      />

      {viewMode === 'preview' ? (
        <LiveResumePreview
          resumeData={formData}
          aiData={aiResumeData}
          activeTemplate={formData.template}
          onSelectTemplate={(id) => updateTopLevel('template', id)}
          onBackToEdit={() => switchViewMode('form')}
        />
      ) : (
        <>
          <div className="builder-intro">
            <p className="eyebrow">Structured Information Input</p>
            <h1>Craft Your Professional Story</h1>
            <p>
              Fill in your details below. Our AI engine will polish your bullet points,
              strengthen phrasing, and format your output into an ATS-ready resume.
            </p>
          </div>

          <TemplateSelector
            selectedTemplate={formData.template}
            onSelect={(id) => updateTopLevel('template', id)}
          />

          <div id="builder-form-start" className="builder-form-anchor" />

          <nav className="builder-tabs" aria-label="Resume Form Sections">
            {BUILDER_TABS.map((tab) => {
              const hasTabError = Object.keys(errors).some((key) => key.startsWith(tab.id))
              return (
                <button
                  key={tab.id}
                  className={`builder-tab ${activeTab === tab.id ? 'is-active' : ''}`}
                  onClick={() => {
                    setActiveTab(tab.id)
                    scrollToForm()
                  }}
                  type="button"
                >
                  {tab.label}
                  {hasTabError && <span className="builder-tab__error-dot" title="Has errors" />}
                </button>
              )
            })}
          </nav>

          {Object.keys(errors).length > 0 && (
            <div className="form-errors-summary" role="alert">
              <strong>Please address the following requirements before proceeding:</strong>
              <ul>
                {Object.entries(errors).map(([key, msg]) => (
                  <li key={key}>{msg}</li>
                ))}
              </ul>
            </div>
          )}

          <BuilderSectionView
            activeTab={activeTab}
            formData={formData}
            errors={errors}
            isValidated={isValidated}
            isGenerating={isGenerating}
            generationProgress={generationProgress}
            generationError={generationError}
            aiResumeData={aiResumeData}
            updateField={updateField}
            updateTopLevel={updateTopLevel}
            handleArrayChange={handleArrayChange}
            addItem={addItem}
            removeItem={removeItem}
            onGenerateAI={handleGenerateAI}
          />

          <BuilderFooter
            activeTab={activeTab}
            tabs={BUILDER_TABS}
            isGenerating={isGenerating}
            onNavigateHome={() => onNavigate('home')}
            onSelectTab={(tabId) => {
              setActiveTab(tabId)
              scrollToForm()
            }}
            onPreview={() => switchViewMode('preview')}
            onGenerateAI={handleGenerateAI}
          />
        </>
      )}

      <ResumeHistoryModal
        isOpen={showHistory}
        onClose={() => setShowHistory(false)}
      />
    </Box>
  )
}
