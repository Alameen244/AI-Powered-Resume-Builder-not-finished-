import { useEffect, useRef, useState } from 'react'

export function PinVerificationModal({
  targetRecord,
  isDeleting,
  errorMessage,
  status = 'idle',
  onCancel,
  onSubmitPin,
}) {
  const [pin, setPin] = useState('')
  const [showPin, setShowPin] = useState(false)
  const [prevTargetId, setPrevTargetId] = useState(null)
  const inputRef = useRef(null)

  if (targetRecord && targetRecord.id !== prevTargetId) {
    setPrevTargetId(targetRecord.id)
    setPin('')
    setShowPin(false)
  } else if (!targetRecord && prevTargetId !== null) {
    setPrevTargetId(null)
  }

  useEffect(() => {
    if (!targetRecord) return undefined
    const focusTimer = window.setTimeout(() => {
      inputRef.current?.focus()
    }, 60)

    const onKeyDown = (event) => {
      if (event.key === 'Escape' && !isDeleting) {
        event.stopPropagation()
        onCancel()
      }
    }

    window.addEventListener('keydown', onKeyDown, true)
    return () => {
      window.clearTimeout(focusTimer)
      window.removeEventListener('keydown', onKeyDown, true)
    }
  }, [targetRecord, isDeleting, onCancel])

  useEffect(() => {
    if (status === 'error') {
      inputRef.current?.focus()
      inputRef.current?.select()
    }
  }, [status, errorMessage])

  if (!targetRecord) return null

  const slotCount = Math.max(4, Math.min(8, pin.length + (pin.length >= 4 && pin.length < 8 ? 1 : 0)))
  const slots = Array.from({ length: slotCount }, (_, idx) => pin[idx] || '')

  const handleSubmit = (event) => {
    event.preventDefault()
    if (!pin.trim() || isDeleting || status === 'unlocked') return
    onSubmitPin(pin.trim())
  }

  const stateClass =
    status === 'error'
      ? 'is-error'
      : status === 'unlocked'
        ? 'is-unlocked'
        : isDeleting
          ? 'is-verifying'
          : ''

  return (
    <div
      className="pin-overlay"
      onClick={() => !isDeleting && status !== 'unlocked' && onCancel()}
      role="dialog"
      aria-modal="true"
      aria-labelledby="pin-modal-title"
    >
      <form
        className={`pin-modal ${stateClass}`}
        onClick={(e) => e.stopPropagation()}
        onSubmit={handleSubmit}
      >
        <div className="pin-vault" aria-hidden="true">
          <span className="pin-vault__ring pin-vault__ring--outer" />
          <span className="pin-vault__ring pin-vault__ring--inner" />
          <div className="pin-vault__core">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
              <path
                className="pin-vault__shackle"
                d="M7.5 10V7.25C7.5 4.9 9.5 3 12 3C14.5 3 16.5 4.9 16.5 7.25V10"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
              <rect
                x="5"
                y="10"
                width="14"
                height="11"
                rx="3"
                stroke="currentColor"
                strokeWidth="1.8"
              />
              <circle cx="12" cy="15.5" r="1.5" fill="currentColor" />
            </svg>
          </div>
        </div>

        <div className="pin-modal__header">
          <span className="pin-modal__eyebrow">Protected Action</span>
          <h4 id="pin-modal-title">
            {status === 'unlocked' ? 'PIN Verified' : 'Enter Admin PIN'}
          </h4>
          <p>
            Confirm security PIN before deleting{' '}
            <code>{targetRecord.file_name}</code>
          </p>
        </div>

        <div
          className="pin-slots-wrap"
          onClick={() => inputRef.current?.focus()}
        >
          <input
            ref={inputRef}
            className="pin-hidden-input"
            type={showPin ? 'text' : 'password'}
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={8}
            value={pin}
            disabled={isDeleting || status === 'unlocked'}
            aria-label="Security PIN code"
            onChange={(e) => {
              const sanitized = e.target.value.replace(/\s+/g, '')
              setPin(sanitized)
            }}
          />
          <div className="pin-slots" aria-hidden="true">
            {slots.map((char, idx) => {
              const isFilled = Boolean(char)
              const isActive = idx === Math.min(pin.length, slotCount - 1) && !isDeleting && status !== 'unlocked'
              return (
                <div
                  key={idx}
                  className={`pin-slot ${isFilled ? 'is-filled' : ''} ${isActive ? 'is-active' : ''}`}
                >
                  {isFilled ? (
                    <span className="pin-slot__glyph">{showPin ? char : '•'}</span>
                  ) : (
                    <span className="pin-slot__caret" />
                  )}
                </div>
              )
            })}
          </div>
          <button
            type="button"
            className="pin-peek-btn"
            onClick={(e) => {
              e.stopPropagation()
              setShowPin((v) => !v)
              inputRef.current?.focus()
            }}
            aria-label={showPin ? 'Hide PIN' : 'Show PIN'}
          >
            {showPin ? 'Hide' : 'Show'}
          </button>
        </div>

        {errorMessage && (
          <div className="pin-feedback pin-feedback--error" role="alert">
            {errorMessage}
          </div>
        )}
        {status === 'unlocked' && (
          <div className="pin-feedback pin-feedback--success" role="status">
            Identity verified — removing record...
          </div>
        )}

        <div className="pin-modal__actions">
          <button
            type="button"
            className="builder-btn"
            onClick={onCancel}
            disabled={isDeleting || status === 'unlocked'}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="builder-btn builder-btn--primary pin-submit-btn"
            disabled={pin.trim().length < 4 || isDeleting || status === 'unlocked'}
          >
            <span>
              {status === 'unlocked'
                ? 'Unlocked'
                : isDeleting
                  ? 'Verifying...'
                  : 'Verify & Delete'}
            </span>
          </button>
        </div>
      </form>
    </div>
  )
}
