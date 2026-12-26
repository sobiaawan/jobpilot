import { getToday } from './format.js'

// Each check gets the value of one field, and the field itself. It returns a message if
// something is wrong. The server checks everything again.

export const isFilled = (label) => (value) =>
  value.trim() ? '' : `${label} is required`

export function isEmail(value) {
  if (!value.trim()) return 'Email is required'
  return /^\S+@\S+\.\S+$/.test(value.trim()) ? '' : 'Enter a valid email address'
}

export const isNewPassword = (value) =>
  value.length >= 8 ? '' : 'Password must be at least 8 characters'

// A day may be empty, but not half typed. A half typed day has an empty value.
export function isPastDay(value, field) {
  if (field.validity.badInput) return 'Enter the whole date'
  return value <= getToday() ? '' : 'This day is in the future'
}

// Returns the messages by field name, only for the fields that are wrong
export function findErrors(form, checks) {
  const messages = Object.entries(checks).map(([name, check]) => {
    const field = form.elements[name]
    return [name, check(field.value, field)]
  })
  return Object.fromEntries(messages.filter(([, message]) => message))
}
