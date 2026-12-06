import { useState } from 'react'
import { initialResumeState } from '../../../data/initialResumeState.js'
import { sampleResumeData } from '../../../data/sampleResumeData.js'
import { generateResumeAI } from '../../../services/api.js'

export const BUILDER_TABS = [
  { id: 'personal', label: '1. Personal & Summary' },
  { id: 'education', label: '2. Education & Certs' },
  { id: 'experience', label: '3. Experience & Projects' },
  { id: 'skills', label: '4. Skills & Additional' },
  { id: 'target', label: '5. Target Job & Review' },
]

export function useBuilderForm() {
  const [formData, setFormData] = useState(initialResumeState)
  const [activeTab, setActiveTab] = useState('personal')
  const [viewMode, setViewMode] = useState('form')
  const [showHistory, setShowHistory] = useState(false)
  const [errors, setErrors] = useState({})
  const [isValidated, setIsValidated] = useState(false)

  const [isGenerating, setIsGenerating] = useState(false)
  const [generationProgress, setGenerationProgress] = useState('')
  const [generationError, setGenerationError] = useState(null)
  const [aiResumeData, setAiResumeData] = useState(null)

  const clearFieldError = (fieldKey) => {
    setErrors((prev) => {
      if (!prev[fieldKey]) return prev
      const updated = { ...prev }
      delete updated[fieldKey]
      return updated
    })
  }

  const updateField = (section, field, value, clearError = false) => {
    setFormData((prev) => ({
      ...prev,
      [section]: { ...prev[section], [field]: value },
    }))
    if (clearError) clearFieldError(`${section}.${field}`)
  }

  const updateTopLevel = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const handleArrayChange = (section, id, field, value) => {
    setFormData((prev) => ({
      ...prev,
      [section]: prev[section].map((item) =>
        item.id === id ? { ...item, [field]: value } : item,
      ),
    }))
    clearFieldError(`${section}.${id}.${field}`)
  }

  const addItem = (section, defaultObj) => {
    const newId = `${section.substring(0, 4)}-${Date.now()}`
    setFormData((prev) => ({
      ...prev,
      [section]: [...prev[section], { ...defaultObj, id: newId }],
    }))
  }

  const removeItem = (section, id) => {
    setFormData((prev) => ({
      ...prev,
      [section]: prev[section].filter((item) => item.id !== id),
    }))
  }

  const scrollToForm = () => {
    setTimeout(() => {
      const anchor = document.getElementById('builder-form-start')
      if (anchor) anchor.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }, 60)
  }

  const validateForm = () => {
    const nextErrors = {}

    if (!formData.personal.fullName.trim()) {
      nextErrors['personal.fullName'] = 'Full Name is required'
    }
    if (!formData.personal.email.trim()) {
      nextErrors['personal.email'] = 'Email is required'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.personal.email.trim())) {
      nextErrors['personal.email'] = 'Enter a valid email address'
    }
    if (!formData.personal.phone.trim()) {
      nextErrors['personal.phone'] = 'Phone number is required'
    }
    if (!formData.personal.location.trim()) {
      nextErrors['personal.location'] = 'Location (City, Country) is required'
    }

    if (formData.education.length === 0) {
      nextErrors['education.general'] = 'At least one education entry is required'
    } else {
      formData.education.forEach((edu) => {
        if (!edu.degree.trim()) nextErrors[`education.${edu.id}.degree`] = 'Degree is required'
        if (!edu.institution.trim()) nextErrors[`education.${edu.id}.institution`] = 'Institution is required'
        if (!edu.startYear.trim()) nextErrors[`education.${edu.id}.startYear`] = 'Start year is required'
        if (!edu.endYear.trim()) nextErrors[`education.${edu.id}.endYear`] = 'End year is required'
      })
    }

    if (!formData.skills.technical.trim()) {
      nextErrors['skills.technical'] = 'Technical skills are required'
    }

    setErrors(nextErrors)
    const valid = Object.keys(nextErrors).length === 0
    setIsValidated(valid)
    return { valid, nextErrors }
  }

  const handleGenerateAI = async () => {
    const { valid, nextErrors } = validateForm()
    if (!valid) {
      const keys = Object.keys(nextErrors)
      if (keys.some((k) => k.startsWith('personal'))) setActiveTab('personal')
      else if (keys.some((k) => k.startsWith('education'))) setActiveTab('education')
      else if (keys.some((k) => k.startsWith('skills'))) setActiveTab('skills')
      scrollToForm()
      return
    }

    setIsGenerating(true)
    setGenerationError(null)
    setGenerationProgress('Connecting to AI generation service...')

    const progressTimer = setTimeout(() => {
      setGenerationProgress('Refining bullet points with action verbs and ATS keywords...')
    }, 1400)

    try {
      const generated = await generateResumeAI(formData)
      clearTimeout(progressTimer)
      setAiResumeData(generated)
      if (generated.summary) {
        setFormData((prev) => ({ ...prev, summary: generated.summary }))
      }
      setViewMode('preview')
    } catch (err) {
      clearTimeout(progressTimer)
      setGenerationError(err.message || 'Failed to generate resume with AI.')
    } finally {
      setIsGenerating(false)
      setGenerationProgress('')
    }
  }

  const switchViewMode = (nextMode) => {
    setViewMode(nextMode)
    window.scrollTo({ top: 0, behavior: 'instant' })
  }

  const fillSample = () => {
    setFormData(sampleResumeData)
    setErrors({})
    setIsValidated(false)
    setAiResumeData(null)
  }

  const resetForm = () => {
    if (!window.confirm('Clear all form fields?')) return
    setFormData(initialResumeState)
    setErrors({})
    setIsValidated(false)
    setAiResumeData(null)
  }

  return {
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
  }
}
