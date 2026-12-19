import { useMemo, useState } from 'react'
import { aboOf, displayGroup } from '../../constants/blood'
import {
  getPasswordRuleStatus,
  validateField,
  validateFormValues,
} from '../../utils/validation'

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

function PasswordChecklist({ password }) {
  const rules = useMemo(() => getPasswordRuleStatus(password), [password])

  return (
    <ul className="password-checklist" aria-label="Password requirements">
      {rules.map((rule) => (
        <li
          key={rule.id}
          className={`password-checklist__item ${rule.ok ? 'is-ok' : 'is-pending'}`}
        >
          <span className="password-checklist__mark" aria-hidden="true">
            {rule.ok ? '✓' : '·'}
          </span>
          <span>{rule.label}</span>
        </li>
      ))}
    </ul>
  )
}

function RecordForm({ fields, mode, initialValues, onSubmit, onCancel, submitLabel }) {
  const visibleFields = fields.filter(
    (field) => !(mode === 'edit' && field.createOnly),
  )
  const [values, setValues] = useState(() =>
    buildInitialValues(fields, initialValues, mode),
  )
  const [errors, setErrors] = useState({})
  const [touched, setTouched] = useState({})
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState('')
  const [attempted, setAttempted] = useState(false)

  const showError = (name) => Boolean((touched[name] || attempted) && errors[name])

  const setFieldError = (fieldName, message) => {
    setErrors((current) => {
      const next = { ...current }
      if (message) next[fieldName] = message
      else delete next[fieldName]
      return next
    })
  }

  const handleChange = (field, rawValue) => {
    // e.g. phone boxes: drop anything that is not a digit while typing
    const value = field.digitsOnly ? rawValue.replace(/\D/g, '') : rawValue
    let nextValues = { ...values, [field.name]: value }

    // e.g. Collection Date fills in Expiry Date (collection + 42 days)
    if (field.fill) {
      const extra = field.fill(nextValues, values)
      if (extra) nextValues = { ...nextValues, ...extra }
    }

    setValues(nextValues)
    if (formError) setFormError('')

    // re-check this field and the fields that depend on it (Expiry -> Collection)
    visibleFields
      .filter((f) => f.name === field.name || f.dependsOn?.includes(field.name))
      .forEach((f) => {
        if (touched[f.name] || attempted) {
          setFieldError(f.name, validateField(f, nextValues[f.name], nextValues))
        }
      })
  }

  const handleBlur = (field) => {
    setTouched((current) => ({ ...current, [field.name]: true }))
    setFieldError(field.name, validateField(field, values[field.name], values))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setFormError('')
    setAttempted(true)

    const nextErrors = validateFormValues(visibleFields, values)
    setErrors(nextErrors)

    if (Object.keys(nextErrors).length > 0) {
      setFormError('Please fix the highlighted fields before saving.')
      return
    }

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
    <form className="record-form" onSubmit={handleSubmit} noValidate>
      <div className="record-form__grid">
        {visibleFields.map((field, index) => {
          const invalid = showError(field.name)
          const isPassword = field.type === 'password' || field.validate === 'password'
          const isGroup = field.name === 'Blood_Group' && field.type === 'select'
          const controlId = `field-${field.name}`
          const errorId = `${controlId}-error`
          // date pickers only offer allowed dates (no year 5555)
          const range = field.type === 'date' && field.range ? field.range(values) : null

          return (
            <div
              key={field.name}
              className={`field field--animated ${invalid ? 'field--invalid' : ''} ${
                field.fullWidth || isGroup ? 'field--full' : ''
              }`}
              style={{ '--field-delay': `${index * 35}ms` }}
            >
              <label
                id={`${controlId}-label`}
                htmlFor={isGroup ? undefined : controlId}
                className="field__label"
              >
                {field.label}
                {field.required ? <span className="field__required"> *</span> : null}
              </label>

              {isGroup ? (
                <div
                  className="group-picker"
                  role="radiogroup"
                  aria-labelledby={`${controlId}-label`}
                  aria-required={field.required}
                  aria-invalid={invalid}
                  aria-describedby={invalid ? errorId : undefined}
                >
                  {field.options.map((option) => (
                    <label key={option} data-abo={aboOf(option)}>
                      <input
                        type="radio"
                        name={controlId}
                        value={option}
                        checked={values[field.name] === option}
                        onChange={() => handleChange(field, option)}
                      />
                      <span>{displayGroup(option)}</span>
                    </label>
                  ))}
                </div>
              ) : field.type === 'select' ? (
                <div className={`select-shell ${invalid ? 'is-invalid' : ''}`}>
                  <select
                    id={controlId}
                    className="select-control"
                    value={values[field.name] ?? ''}
                    onChange={(event) => handleChange(field, event.target.value)}
                    onBlur={() => handleBlur(field)}
                    required={field.required}
                    aria-invalid={invalid}
                    aria-describedby={invalid ? errorId : undefined}
                  >
                    <option value="">Select {field.label.toLowerCase()}…</option>
                    {field.options.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </div>
              ) : (
                <input
                  id={controlId}
                  className={`text-control ${invalid ? 'is-invalid' : ''}`}
                  type={field.type || 'text'}
                  value={values[field.name] ?? ''}
                  onChange={(event) => handleChange(field, event.target.value)}
                  onBlur={() => handleBlur(field)}
                  required={field.required}
                  maxLength={field.maxLength}
                  min={range ? range.min : field.min}
                  max={range ? range.max : field.max}
                  step={field.step}
                  inputMode={field.inputMode}
                  placeholder={field.placeholder}
                  aria-invalid={invalid}
                  aria-describedby={invalid ? errorId : undefined}
                  autoComplete={isPassword ? 'new-password' : undefined}
                />
              )}

              {isPassword ? (
                <PasswordChecklist password={values[field.name] ?? ''} />
              ) : null}

              {invalid ? (
                <span id={errorId} className="field-hint field-hint--error" role="alert">
                  {errors[field.name]}
                </span>
              ) : field.hint ? (
                <span className="field-hint field-hint--muted">{field.hint}</span>
              ) : null}
            </div>
          )
        })}
      </div>

      {formError ? (
        <p className="status-message error status-message--pulse" role="alert">
          {formError}
        </p>
      ) : null}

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
