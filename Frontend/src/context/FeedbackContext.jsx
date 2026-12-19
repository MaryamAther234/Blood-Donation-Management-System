import { useCallback, useMemo, useRef, useState } from 'react'
import Modal from '../components/ui/Modal'
import { FeedbackContext } from './feedback-context'

const TOAST_MS = 3200

export function FeedbackProvider({ children }) {
  const [dialog, setDialog] = useState(null)
  const [toasts, setToasts] = useState([])
  const nextId = useRef(0)

  const toast = useCallback((message) => {
    nextId.current += 1
    const id = nextId.current
    setToasts((current) => [...current, { id, message }])
    window.setTimeout(() => {
      setToasts((current) => current.filter((item) => item.id !== id))
    }, TOAST_MS)
  }, [])

  // Replaces window.confirm: resolves true / false
  const confirm = useCallback(
    (options) =>
      new Promise((resolve) => {
        setDialog({ cancelLabel: 'Cancel', ...options, resolve })
      }),
    [],
  )

  const answer = useCallback(
    (value) => {
      dialog?.resolve(value)
      setDialog(null)
    },
    [dialog],
  )
  const dismiss = useCallback(() => answer(false), [answer])

  const value = useMemo(() => ({ confirm, toast }), [confirm, toast])

  return (
    <FeedbackContext.Provider value={value}>
      {children}

      {dialog && (
        <Modal title={dialog.title} onClose={dismiss} size="confirm">
          <p className="confirm-text">{dialog.message}</p>
          <div className="record-form__actions">
            {dialog.cancelLabel && (
              <button type="button" className="btn-ghost" onClick={dismiss} autoFocus>
                {dialog.cancelLabel}
              </button>
            )}
            <button
              type="button"
              className={dialog.danger ? 'btn-primary btn-primary--danger' : 'btn-primary'}
              onClick={() => answer(true)}
            >
              {dialog.confirmLabel}
            </button>
          </div>
        </Modal>
      )}

      <div className="toasts" role="status" aria-live="polite">
        {toasts.map((item) => (
          <p key={item.id} className="toast">
            {item.message}
          </p>
        ))}
      </div>
    </FeedbackContext.Provider>
  )
}
