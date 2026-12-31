// Dates are shown in Ghana time, which is the same as UTC all year.
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
]

const parse = (value) => {
  const date = value ? new Date(value) : null
  return date && !Number.isNaN(date.getTime()) ? date : null
}

// GH¢ 2,721, with a space that never breaks across lines
export const money = (amount) => `GH¢\u00a0${Math.round(Number(amount) || 0).toLocaleString('en-GB')}`

// Wed 6 Jan
export const shortDay = (value) => {
  const date = parse(value)
  return date ? `${DAYS[date.getUTCDay()]} ${date.getUTCDate()} ${MONTHS[date.getUTCMonth()].slice(0, 3)}` : ''
}

// 6 January
export const longDay = (value) => {
  const date = parse(value)
  return date ? `${date.getUTCDate()} ${MONTHS[date.getUTCMonth()]}` : ''
}

// January 2027
export const monthYear = (value) => {
  const date = parse(value)
  return date ? `${MONTHS[date.getUTCMonth()]} ${date.getUTCFullYear()}` : ''
}

// 2027-01-06, for date inputs and for grouping by day
export const isoDay = (value) => parse(value)?.toISOString().slice(0, 10) || ''

export const count = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`

// Shortens text at the end of a word
export const excerpt = (text = '', max = 150) => {
  if (text.length <= max) return text
  const cut = text.slice(0, max + 1)
  return `${cut.slice(0, cut.lastIndexOf(' ')).replace(/[\s.,;:]+$/, '')}…`
}
