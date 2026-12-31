import { Link } from 'react-router-dom'
import { shortDay } from '../../lib/format'
import { idOf, jobDetails } from '../../lib/jobs'

const show = ({ value }) => (/^\d{4}-\d{2}-\d{2}$/.test(value) ? shortDay(value) : value)

export default function JobDescription({ job }) {
  const details = jobDetails(job)
  const requirements = job.intake_details?.requirements
  const owner = job.owner_id

  return (
    <section>
      <h2>The job</h2>
      <p className="job-text">{job.description}</p>
      {requirements && (
        <>
          <h3>What the client asks for</h3>
          <p className="job-text">{requirements}</p>
        </>
      )}
      <dl className="facts">
        {details.map((detail) => (
          <div key={detail.label}><dt>{detail.label}</dt><dd>{show(detail)}</dd></div>
        ))}
        {owner?.name && (
          <div><dt>Posted by</dt><dd><Link to={`/providers/${idOf(owner)}`}>{owner.name}</Link></dd></div>
        )}
      </dl>
    </section>
  )
}
