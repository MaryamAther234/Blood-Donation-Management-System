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

/** Today as YYYY-MM-DD in the user's own time zone */
export function todayText() {
  const now = new Date()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${now.getFullYear()}-${month}-${day}`
}

/** 'YYYY-MM-DD' + n days (calendar arithmetic, no time-zone drift) */
export function addDays(text, days) {
  const [year, month, day] = text.split('-').map(Number)
  return new Date(Date.UTC(year, month - 1, day + days)).toISOString().slice(0, 10)
}

/** 'YYYY-MM-DD' + n years */
export function addYears(text, years) {
  const [year, month, day] = text.split('-').map(Number)
  return new Date(Date.UTC(year + years, month - 1, day)).toISOString().slice(0, 10)
}

/** YYYY-MM-DD and a real calendar date (rejects 2000-13-45 and 2023-02-30) */
export function isRealDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const [year, month, day] = value.split('-').map(Number)
  const date = new Date(year, month - 1, day)
  return (
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
  )
}

function ageFromDate(value) {
  const [year, month, day] = value.split('-').map(Number)
  const now = new Date()
  let age = now.getFullYear() - year
  const hadBirthday =
    now.getMonth() + 1 > month || (now.getMonth() + 1 === month && now.getDate() >= day)
  if (!hadBirthday) age -= 1
  return age
}

/**
 * field.range(values) -> { min, max } gives the allowed dates (also used as the
 * date picker's min/max). It gets all form values, so Expiry can depend on
 * Collection Date.
 */
export function validateField(field, rawValue, values = {}) {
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
    if (field.min !== undefined && Number(value) < field.min) {
      return `${field.label} must be at least ${field.min}.`
    }
    if (field.max !== undefined && Number(value) > field.max) {
      return `${field.label} must be at most ${field.max}.`
    }
    if (field.multipleOf && Number(value) % field.multipleOf !== 0) {
      return `${field.label} must be a multiple of ${field.multipleOf}.`
    }
  }

  if (field.type === 'date' && value) {
    if (!isRealDate(value)) {
      return `${field.label} must be a valid date.`
    }
    if (field.notFuture && value > todayText()) {
      return `${field.label} cannot be in the future.`
    }
    if (field.age) {
      const age = ageFromDate(value)
      if (age < field.age.min || age > field.age.max) {
        return `Donor must be between ${field.age.min} and ${field.age.max} years old.`
      }
    }
    if (field.range) {
      const { min, max } = field.range(values)
      if ((min && value < min) || (max && value > max)) {
        return field.rangeMessage
          ? field.rangeMessage(min, max, values)
          : `${field.label} must be between ${min} and ${max}.`
      }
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
    const message = validateField(field, values[field.name], values)
    if (message) errors[field.name] = message
  })
  return errors
}
