import { PersonalSection } from '../../../components/builder/sections/PersonalSection.jsx'
import { EducationSection } from '../../../components/builder/sections/EducationSection.jsx'
import { ExperienceSection } from '../../../components/builder/sections/ExperienceSection.jsx'
import { SkillsSection } from '../../../components/builder/sections/SkillsSection.jsx'
import { TargetJobSection } from '../../../components/builder/sections/TargetJobSection.jsx'

export function BuilderSectionView({
  activeTab,
  formData,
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
  onGenerateAI,
}) {
  if (activeTab === 'personal') {
    return (
      <PersonalSection
        data={formData.personal}
        summary={formData.summary}
        onChangePersonal={(field, val) => updateField('personal', field, val, true)}
        onChangeSummary={(val) => updateTopLevel('summary', val)}
        errors={errors}
      />
    )
  }

  if (activeTab === 'education') {
    return (
      <EducationSection
        education={formData.education}
        certifications={formData.certifications}
        onUpdateEducation={(id, field, val) => handleArrayChange('education', id, field, val)}
        onAddEducation={() =>
          addItem('education', {
            degree: '',
            institution: '',
            location: '',
            startYear: '',
            endYear: '',
            grade: '',
          })
        }
        onRemoveEducation={(id) => removeItem('education', id)}
        onUpdateCert={(id, field, val) => handleArrayChange('certifications', id, field, val)}
        onAddCert={() => addItem('certifications', { name: '', issuer: '', year: '' })}
        onRemoveCert={(id) => removeItem('certifications', id)}
        errors={errors}
      />
    )
  }

  if (activeTab === 'experience') {
    return (
      <ExperienceSection
        experience={formData.experience}
        projects={formData.projects}
        onUpdateExperience={(id, field, val) => handleArrayChange('experience', id, field, val)}
        onAddExperience={() =>
          addItem('experience', {
            jobTitle: '',
            company: '',
            duration: '',
            responsibilities: '',
            achievements: '',
          })
        }
        onRemoveExperience={(id) => removeItem('experience', id)}
        onUpdateProject={(id, field, val) => handleArrayChange('projects', id, field, val)}
        onAddProject={() =>
          addItem('projects', {
            name: '',
            description: '',
            technologies: '',
            url: '',
          })
        }
        onRemoveProject={(id) => removeItem('projects', id)}
        errors={errors}
      />
    )
  }

  if (activeTab === 'skills') {
    return (
      <SkillsSection
        skills={formData.skills}
        additional={formData.additional}
        onUpdateSkills={(field, val) => updateField('skills', field, val, true)}
        onUpdateAdditional={(field, val) => updateField('additional', field, val)}
        errors={errors}
      />
    )
  }

  return (
    <TargetJobSection
      jobDescription={formData.jobDescription}
      onChangeJobDescription={(val) => updateTopLevel('jobDescription', val)}
      formData={formData}
      isValidated={isValidated}
      onGenerateAI={onGenerateAI}
      isGenerating={isGenerating}
      generationProgress={generationProgress}
      generationError={generationError}
      generatedData={aiResumeData}
    />
  )
}
