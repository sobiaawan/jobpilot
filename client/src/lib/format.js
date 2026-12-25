const dateFormat = new Intl.DateTimeFormat('en-GB', { dateStyle: 'long' })
const numberFormat = new Intl.NumberFormat('en-US')

// "22 December 2026"
export const formatDate = (date) => dateFormat.format(new Date(date))

// "15,000"
export const formatNumber = (number) => numberFormat.format(number)

// "unit testing" becomes "Unit testing", but "npm", "jQuery" and "iOS" stay as they are
export const startWithCapital = (text) =>
  text.replace(/^[a-z]{4}/, (start) => start[0].toUpperCase() + start.slice(1))
