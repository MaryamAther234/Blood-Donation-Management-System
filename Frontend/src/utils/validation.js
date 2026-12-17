/** Mirrors Database/sp_ValidatePasswordStrength.sql rules. */
export const PASSWORD_RULES = [
  {
    id: 'length',
    label: 'At least 8 characters',
    test: (value) => value.length >= 8,
  },
  {
    id: 'upper',
    label: 'One uppercase letter (A–Z)',
    test: (value) => /[A-Z]/.test(value),
  },
  {
    id: 'lower',
    label: 'One lowercase letter (a–z)',
    test: (value) => /[a-z]/.test(value),
  },
  {
    id: 'digit',
    label: 'One number (0–9)',
    test: (value) => /\d/.test(value),
  },
  {
    id: 'special',
    label: 'One special character (e.g. @ # !)',
    test: (value) => /[^A-Za-z0-9]/.test(value),
  },
]

export function getPasswordRuleStatus(password = '') {
  return PASSWORD_RULES.map((rule) => ({
    ...rule,
    ok: rule.test(password),
  }))
}

const PASSWORD_ERROR_BY_ID = {
  length: 'Password must be at least 8 characters.',
  upper: 'Password must include an uppercase letter (A-Z).',
  lower: 'Password must include a lowercase letter (a-z).',
  digit: 'Password must include a number (0-9).',
  special: 'Password must include a special character (e.g. @ # !).',
}

export function validatePassword(password = '') {
  const failed = getPasswordRuleStatus(password).find((rule) => !rule.ok)
  return failed ? PASSWORD_ERROR_BY_ID[failed.id] : ''
}

export function validateField(field, rawValue) {
  const value = rawValue == null ? '' : String(rawValue)
  const trimmed = value.trim()

  if (field.required && trimmed === '') {
    if (field.type === 'select') return `Please select a ${field.label.toLowerCase()}.`
    return `${field.label} is required.`
  }

  if (!field.required && (field.optional || trimmed === '')) {
    return ''
  }

  if (field.type === 'select' && field.options?.length) {
    if (!field.options.includes(value)) {
      return `Choose a valid ${field.label.toLowerCase()} from the list.`
    }
  }

  if (field.maxLength && value.length > field.maxLength) {
    return `${field.label} must be at most ${field.maxLength} characters.`
  }

  if (field.type === 'number') {
    if (value === '' || Number.isNaN(Number(value))) {
      return `${field.label} must be a valid number.`
    }
    if (Number(value) < 0) {
      return `${field.label} cannot be negative.`
    }
  }

  if (field.type === 'date' && value) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
      return `${field.label} must be a valid date.`
    }
  }

  if (field.type === 'password' || field.validate === 'password') {
    return validatePassword(value)
  }

  if (field.pattern) {
    const regex = field.pattern instanceof RegExp ? field.pattern : new RegExp(field.pattern)
    if (!regex.test(value)) {
      return field.patternMessage || `${field.label} format is not valid.`
    }
  }

  return ''
}

export function validateFormValues(fields, values) {
  const errors = {}
  fields.forEach((field) => {
    const message = validateField(field, values[field.name])
    if (message) errors[field.name] = message
  })
  return errors
}
