const dateFormat = new Intl.DateTimeFormat('en-GB', { dateStyle: 'long' })
const numberFormat = new Intl.NumberFormat('en-US')

// "22 December 2026"
export const formatDate = (date) => dateFormat.format(new Date(date))

// "15,000"
export const formatNumber = (number) => numberFormat.format(number)
