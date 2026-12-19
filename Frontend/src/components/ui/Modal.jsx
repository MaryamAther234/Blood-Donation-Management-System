import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'

function Modal({ title, onClose, children, size = 'form' }) {
  const panelRef = useRef(null)

  // Move keyboard focus into the dialog, and give it back afterwards
  useEffect(() => {
    const previous = document.activeElement
    const panel = panelRef.current
    if (panel && !panel.contains(previous)) panel.focus()
    return () => previous?.focus?.()
  }, [])

  useEffect(() => {
    const handleKey = (event) => {
      // Escape inside a dropdown or date picker only closes that picker
      const inPicker = event.target?.matches?.('select, input[type="date"]')
      if (event.key === 'Escape' && !inPicker) onClose()
    }
    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [onClose])

  return createPortal(
    <div className="modal-backdrop" role="presentation" onClick={onClose}>
      <div
        ref={panelRef}
        className={`modal-panel modal-panel--${size}`}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="modal-header">
          <h3>{title}</h3>
          <button type="button" className="btn-ghost btn-ghost--small" onClick={onClose}>
            Close
          </button>
        </div>
        <div className="modal-body">{children}</div>
      </div>
    </div>,
    document.body,
  )
}

export default Modal
