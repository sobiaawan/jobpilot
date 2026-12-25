// Each check gets the value of one field. It returns a message if something is wrong.
// The server checks everything again.

export const isFilled = (label) => (value) =>
  value.trim() ? '' : `${label} is required`

export function isEmail(value) {
  if (!value.trim()) return 'Email is required'
  return /^\S+@\S+\.\S+$/.test(value.trim()) ? '' : 'Enter a valid email address'
}

export const isNewPassword = (value) =>
  value.length >= 8 ? '' : 'Password must be at least 8 characters'

// Returns the messages by field name, only for the fields that are wrong
export function findErrors(values, checks) {
  const messages = Object.entries(checks).map(([name, check]) => [name, check(values[name])])
  return Object.fromEntries(messages.filter(([, message]) => message))
}
