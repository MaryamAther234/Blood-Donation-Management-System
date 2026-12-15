import { useState } from 'react'

function toInputValue(field, value) {
  if (value == null) return ''
  if (field.type === 'date') return String(value).slice(0, 10)
  return String(value)
}

function buildInitialValues(fields, initialValues, mode) {
  const values = {}
  fields.forEach((field) => {
    if (mode === 'edit' && field.createOnly) return
    values[field.name] = toInputValue(field, initialValues?.[field.name])
  })
  return values
}

function RecordForm({ fields, mode, initialValues, onSubmit, onCancel, submitLabel }) {
  const visibleFields = fields.filter(
    (field) => !(mode === 'edit' && field.createOnly),
  )
  const [values, setValues] = useState(() =>
    buildInitialValues(fields, initialValues, mode),
  )
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState('')

  const handleChange = (name, value) => {
    setValues((current) => ({ ...current, [name]: value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setFormError('')
    setSaving(true)

    try {
      const payload = {}
      visibleFields.forEach((field) => {
        const raw = values[field.name]
        if (field.type === 'number') {
          payload[field.name] = raw === '' ? null : Number(raw)
        } else if (field.optional && raw === '') {
          payload[field.name] = null
        } else {
          payload[field.name] = raw
        }
      })

      await onSubmit(payload)
    } catch (error) {
      setFormError(error.message || 'Could not save record.')
      setSaving(false)
      return
    }

    setSaving(false)
  }

  return (
    <form className="record-form" onSubmit={handleSubmit}>
      <div className="record-form__grid">
        {visibleFields.map((field) => (
          <label key={field.name} className="field">
            <span>
              {field.label}
              {field.required ? ' *' : ''}
            </span>

            {field.type === 'select' ? (
              <select
                value={values[field.name] ?? ''}
                onChange={(event) => handleChange(field.name, event.target.value)}
                required={field.required}
              >
                <option value="">Select...</option>
                {field.options.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            ) : (
              <input
                type={field.type || 'text'}
                value={values[field.name] ?? ''}
                onChange={(event) => handleChange(field.name, event.target.value)}
                required={field.required}
                maxLength={field.maxLength}
              />
            )}
          </label>
        ))}
      </div>

      {formError && <p className="status-message error">{formError}</p>}

      <div className="record-form__actions">
        <button type="button" className="btn-ghost" onClick={onCancel} disabled={saving}>
          Cancel
        </button>
        <button type="submit" className="btn-primary" disabled={saving}>
          {saving ? 'Saving...' : submitLabel}
        </button>
      </div>
    </form>
  )
}

export default RecordForm
