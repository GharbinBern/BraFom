import { CATEGORIES, findCategory } from './categories'

export const REPO_URL = 'https://github.com/GharbinBern/BraFom'

// The API returns a reference either as an id or as the full record
export const idOf = (ref) => {
  const id = ref && typeof ref === 'object' ? ref._id : ref
  return id ? String(id) : ''
}

export const sameId = (a, b) => !!idOf(a) && idOf(a) === idOf(b)

export const jobPlace = (job) => {
  const details = job?.intake_details || {}
  if (details.pickup_location && details.dropoff_location) {
    return `${details.pickup_location} to ${details.dropoff_location}`
  }
  return details.location || details.pickup_location || ''
}

// The answers from the Post a job form, with readable labels
export const jobDetails = (job) => {
  const details = job?.intake_details || {}
  return (findCategory(job?.category)?.fields || [])
    .filter((field) => typeof details[field.name] === 'string' && details[field.name].trim())
    .map((field) => ({ label: field.label.replace(/\?$/, ''), value: details[field.name], type: field.type }))
}

export const byClosing = (a, b) => new Date(a.deadline) - new Date(b.deadline)

export const stillOpen = (job) => job.status === 'open' && new Date(job.deadline) > new Date()

export const countByCategory = (jobs) =>
  Object.fromEntries(CATEGORIES.map((c) => [c.value, jobs.filter((job) => job.category === c.value).length]))

// Every account starts with a default rating of 5, so a rating only means
// something when there are reviews behind it.
export const ratingOf = (user) =>
  Number(user?.reviews_count) > 0 && user.average_rating ? Number(user.average_rating).toFixed(1) : null

export const agreedPrice = (job) =>
  job.contract_terms?.agreed_price || job.escrow_amount || job.winning_bid_id?.amount || 0
