import { count, shortDay } from '../lib/format'

// The five steps of a job. Everything after the choice, up to approval, is the
// "Work done" step. The job is finished when the simulated payment is released.
const currentStep = (job) => {
  if (job.workflow_stage === 'completed' || job.status === 'completed') return 5
  if (job.winning_bid_id) return 3
  return job.bids_sealed ? 1 : 2
}

export default function Steps({ job }) {
  const current = currentStep(job)
  const labels = [
    `Posted ${shortDay(job.createdAt)}`,
    current === 1 ? `Bids open ${shortDay(job.deadline)}` : `${count(job.bids_count || 0, 'bid')} opened ${shortDay(job.deadline)}`,
    current > 2 ? 'Provider chosen' : 'Choose a provider',
    'Work done',
    'Release payment, simulated',
  ]

  return (
    <ol className="steps">
      {labels.map((label, i) => (
        <li key={label} className={i < current ? 'is-done' : i === current ? 'is-current' : ''} aria-current={i === current ? 'step' : undefined}>
          {label}
          {i < current && <span className="visually-hidden"> (done)</span>}
        </li>
      ))}
    </ol>
  )
}
