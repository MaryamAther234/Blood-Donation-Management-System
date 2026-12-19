/**
 * Input rules for the forms. They mirror Backend/utils/validate.js,
 * which is the real guard: the backend rejects the same bad values.
 * Used as  { name: 'Name', ..., ...PERSON_NAME }  in constants/resources.js
 */

// People: letters, spaces and . ' -   (no digits, no symbols)
export const PERSON_NAME = {
  pattern: /^\p{L}[\p{L} .'-]{1,99}$/u,
  patternMessage: 'Name must contain letters only (no digits or symbols), 2-100 characters.',
  maxLength: 100,
}

// Hospitals, blood banks, test types, qualifications...: may contain digits but need letters
export const PLACE_NAME = {
  pattern: /^(?=.*\p{L})[\p{L}\p{N} .,'&()/#:+-]{2,100}$/u,
  patternMessage: 'Must contain letters (it cannot be only numbers), 2-100 characters.',
  maxLength: 100,
}

export const ADDRESS = {
  pattern: /^(?=.*\p{L})[\p{L}\p{N} .,'&()/#:+-]{5,200}$/u,
  patternMessage: 'Address must contain letters and be 5-200 characters.',
  maxLength: 200,
}

export const PHONE = {
  pattern: /^\+?[0-9][0-9 -]{5,18}[0-9]$/,
  patternMessage: 'Enter a valid phone number: digits only, optional + at the start (7-20 characters).',
  maxLength: 20,
}

// Recipient phone: Pakistani number, digits only, 11 digits starting with 0
// (same rule as the SQL CHECK chk_recipient_phone and Backend/utils/validate.js)
export const PK_PHONE = {
  pattern: /^0\d{10}$/,
  patternMessage: 'Phone must be 11 digits starting with 0, numbers only (e.g. 03001234567).',
  maxLength: 11,
  digitsOnly: true,
  inputMode: 'numeric',
  placeholder: '03001234567',
}

// Record IDs such as D001, RCP001: letters, digits, - and _ (no spaces)
export const ID_RULE = {
  pattern: /^[A-Za-z0-9_-]{1,10}$/,
  patternMessage: 'ID may contain only letters, numbers, - and _ (no spaces), up to 10 characters.',
}

export const USERNAME = {
  pattern: /^[A-Za-z0-9._@+-]{3,50}$/,
  patternMessage: 'Username must be 3-50 characters with no spaces (letters, numbers and . _ @ + - only).',
}

// Donor age limits (same as MIN_DONOR_AGE / MAX_DONOR_AGE in the backend)
export const DONOR_AGE = { min: 18, max: 65 }

// Date windows, always counted from today (same numbers as the backend)
export const RECORD_WINDOW_DAYS = 365 // record dates: at most 1 year old
export const SHELF_LIFE_DAYS = 42 // a blood unit expires at most 42 days after collection

// Blood unit volume: whole 450 ml bags (same as SQL CHECK chk_unit_volume)
export const UNIT_VOLUME = { step: 450, max: 900 }
