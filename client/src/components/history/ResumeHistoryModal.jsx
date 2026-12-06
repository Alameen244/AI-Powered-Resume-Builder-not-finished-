import { useCallback, useEffect, useRef, useState } from 'react'
import { getResumeHistory, deleteResumeRecord } from '../../services/api.js'
import { PinVerificationModal } from './PinVerificationModal.jsx'
import './history.css'

const SKELETON_ROWS = [0, 1, 2]

export function ResumeHistoryModal({ isOpen, onClose }) {
  const [records, setRecords] = useState([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState(null)
  const [prevOpen, setPrevOpen] = useState(false)

  const [pendingDelete, setPendingDelete] = useState(null)
  const [pinStatus, setPinStatus] = useState('idle') // 'idle' | 'verifying' | 'error' | 'unlocked'
  const [pinError, setPinError] = useState('')
  const requestIdRef = useRef(0)

  if (isOpen !== prevOpen) {
    setPrevOpen(isOpen)
    if (isOpen) {
      setIsLoading(true)
      setError(null)
    } else {
      setPendingDelete(null)
      setPinStatus('idle')
      setPinError('')
    }
  }

  const reloadHistory = useCallback(async () => {
    const reqId = ++requestIdRef.current
    setIsLoading(true)
    setError(null)
    try {
      const data = await getResumeHistory(50)
      if (requestIdRef.current === reqId) {
        setRecords(Array.isArray(data) ? data : [])
      }
    } catch (err) {
      if (requestIdRef.current === reqId) {
        setError(err.message || 'Could not load resume history records')
      }
    } finally {
      if (requestIdRef.current === reqId) {
        setIsLoading(false)
      }
    }
  }, [])

  useEffect(() => {
    if (!isOpen) return undefined
    const timer = window.setTimeout(() => {
      reloadHistory()
    }, 0)
    return () => {
      window.clearTimeout(timer)
      requestIdRef.current += 1
    }
  }, [isOpen, reloadHistory])

  useEffect(() => {
    if (!isOpen) return undefined
    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !pendingDelete) {
        onClose()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, pendingDelete, onClose])

  const openPinPrompt = (record) => {
    setPendingDelete(record)
    setPinStatus('idle')
    setPinError('')
  }

  const handleConfirmDelete = async (pin) => {
    if (!pendingDelete) return
    setPinStatus('verifying')
    setPinError('')

    try {
      await deleteResumeRecord(pendingDelete.id, pin)
      setPinStatus('unlocked')
      const deletedId = pendingDelete.id

      window.setTimeout(() => {
        setRecords((prev) => prev.filter((r) => r.id !== deletedId))
        setPendingDelete(null)
        setPinStatus('idle')
      }, 420)
    } catch (err) {
      setPinStatus('error')
      setPinError(err.message || 'Incorrect verification PIN.')
    }
  }

  if (!isOpen) return null

  const formatTimestamp = (ts) => {
    if (!ts) return '—'
    const date = new Date(ts)
    return isNaN(date.getTime())
      ? ts
      : date.toLocaleDateString(undefined, {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        })
  }

  const getTemplateLabel = (templateName) => {
    switch (templateName) {
      case 'developer':
        return { label: 'Technical Depth', class: 'template-badge--developer' }
      case 'systems':
        return { label: 'Executive Signal', class: 'template-badge--systems' }
      case 'creative':
      default:
        return { label: 'Modern Minimal', class: 'template-badge--creative' }
    }
  }

  return (
    <div className="history-overlay" onClick={onClose} role="dialog" aria-modal="true" aria-labelledby="history-modal-title">
      <div className="history-modal" onClick={(e) => e.stopPropagation()}>
        <div className="history-modal__header">
          <div>
            <h3 className="history-modal__title" id="history-modal-title">PDF Generation History</h3>
            <p className="history-modal__subtitle">
              Audit log of generated resumes recorded in MySQL (`generated_resumes`)
            </p>
          </div>
          <button className="history-modal__close" type="button" onClick={onClose} aria-label="Close history modal">
            ✕
          </button>
        </div>

        <div className="history-disclaimer">
          <strong>🔒 Privacy & Data Minimization Notice:</strong> This database table records only
          PDF file generation metadata (filename, byte size, chosen template, and timestamp). In
          accordance with strict privacy design, <em>no personal candidate information, phone
          numbers, emails, or resume texts are stored on the server</em>. Downloaded PDFs reside
          strictly on your local device.
        </div>

        <div className="history-scroll">
          {isLoading ? (
            <div className="history-loader" role="status" aria-live="polite" aria-label="Loading resume history">
              <div className="history-loader__stage" aria-hidden="true">
                <span className="history-loader__orbit history-loader__orbit--outer" />
                <span className="history-loader__orbit history-loader__orbit--inner" />
                <div className="history-loader__doc">
                  <span className="history-loader__beam" />
                  <b />
                  <i />
                  <i />
                  <i />
                </div>
              </div>
              <div className="history-loader__copy">
                <strong>Syncing generation archive</strong>
                <span>Fetching latest resume exports from database</span>
              </div>
              <div className="history-skeleton" aria-hidden="true">
                {SKELETON_ROWS.map((row) => (
                  <div className="history-skeleton__row" key={row} style={{ '--sk-i': row }}>
                    <span className="history-skeleton__cell history-skeleton__cell--title" />
                    <span className="history-skeleton__cell history-skeleton__cell--badge" />
                    <span className="history-skeleton__cell history-skeleton__cell--meta" />
                    <span className="history-skeleton__cell history-skeleton__cell--date" />
                  </div>
                ))}
              </div>
            </div>
          ) : error ? (
            <div className="history-error">
              <p>⚠️ {error}</p>
              <button className="builder-btn" type="button" onClick={reloadHistory}>
                Retry
              </button>
            </div>
          ) : records.length === 0 ? (
            <div className="history-empty">
              <h4>No Generation Records Found</h4>
              <p>When you click "Download PDF" in the live preview, the generation metadata will appear here.</p>
            </div>
          ) : (
            <table className="history-table">
              <thead>
                <tr>
                  <th>PDF Filename</th>
                  <th>Template</th>
                  <th>File Size</th>
                  <th>Generated At</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {records.map((item, index) => {
                  const tmpl = getTemplateLabel(item.template_name)
                  const sizeKb = Math.round(item.file_size / 1024)
                  return (
                    <tr
                      className="history-row"
                      key={item.id}
                      style={{ '--row-i': Math.min(index, 8) }}
                    >
                      <td data-label="PDF Filename">
                        <span className="history-filename">
                          📄 {item.file_name}
                        </span>
                      </td>
                      <td data-label="Template">
                        <span className={`template-badge ${tmpl.class}`}>{tmpl.label}</span>
                      </td>
                      <td data-label="File Size">{sizeKb} KB</td>
                      <td data-label="Generated At" style={{ color: 'var(--text-muted)', fontSize: '0.84rem' }}>
                        {formatTimestamp(item.generation_timestamp)}
                      </td>
                      <td data-label="Action">
                        <button
                          className="delete-record-btn"
                          type="button"
                          onClick={() => openPinPrompt(item)}
                          title="Delete metadata record"
                        >
                          🗑️ Delete
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          )}
        </div>

        <div className="history-modal__footer">
          <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
            Total Recorded Exports: <strong>{records.length}</strong>
          </span>
          <div className="history-modal__footer-actions">
            <button
              className={`builder-btn history-refresh-btn ${isLoading ? 'is-spinning' : ''}`}
              type="button"
              onClick={reloadHistory}
              disabled={isLoading}
            >
              <span className="history-refresh-btn__icon" aria-hidden="true">↻</span>
              <span>{isLoading ? 'Refreshing...' : 'Refresh'}</span>
            </button>
            <button className="builder-btn builder-btn--primary" type="button" onClick={onClose}>
              Close
            </button>
          </div>
        </div>
      </div>

      <PinVerificationModal
        targetRecord={pendingDelete}
        isDeleting={pinStatus === 'verifying'}
        status={pinStatus}
        errorMessage={pinError}
        onCancel={() => {
          setPendingDelete(null)
          setPinStatus('idle')
          setPinError('')
        }}
        onSubmitPin={handleConfirmDelete}
      />
    </div>
  )
}
