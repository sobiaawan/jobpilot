const dateFormat = new Intl.DateTimeFormat('en-GB', { dateStyle: 'long' })
const numberFormat = new Intl.NumberFormat('en-US')

// "22 December 2026"
export const formatDate = (date) => dateFormat.format(new Date(date))

// "22 Dec", or "22 Dec 2025" for another year. A day without a time, such as "2026-12-22",
// is the same in every time zone.
export function formatShortDate(text) {
  const date = new Date(text)
  const isThisYear = date.getFullYear() === new Date().getFullYear()
  return date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: isThisYear ? undefined : 'numeric',
    timeZone: text.includes('T') ? undefined : 'UTC',
  })
}

// "15,000"
export const formatNumber = (number) => numberFormat.format(number)

// Today in the user's own time zone, as "2026-12-22". Date fields use the same format.
export function getToday() {
  const now = new Date()
  const parts = [now.getFullYear(), now.getMonth() + 1, now.getDate()]
  return parts.map((part) => String(part).padStart(2, '0')).join('-')
}

// "unit testing" becomes "Unit testing", but "npm", "jQuery" and "iOS" stay as they are
export const startWithCapital = (text) =>
  text.replace(/^[a-z]{4}/, (start) => start[0].toUpperCase() + start.slice(1))
