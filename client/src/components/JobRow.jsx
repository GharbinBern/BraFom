import { Link } from 'react-router-dom'
import { categoryLabel } from '../lib/categories'
import { excerpt, shortDay } from '../lib/format'
import { jobPlace } from '../lib/jobs'
import Envelopes from './Envelopes'
import Price from './Price'

// One job in a list. `note` replaces the envelopes, `closing` adds the date.
export default function JobRow({ job, note, price, closing = false, description = false }) {
  const facts = [jobPlace(job), categoryLabel(job.category), closing && `Closes ${shortDay(job.deadline)}`]
  return (
    <Link to={`/jobs/${job._id}`} className="job-row">
      <span className="job-row-title">{job.title}</span>
      <span className="job-row-facts">{facts.filter(Boolean).join('. ')}</span>
      {description && <span className="job-row-text">{excerpt(job.description)}</span>}
      <span className="job-row-bids">{note || <Envelopes bids={job.bids_count} />}</span>
      <Price amount={price ?? job.budget} />
    </Link>
  )
}
