import { count, longDay, money } from './format'
import { agreedPrice, idOf, sameId } from './jobs'

const forProvider = (bid) => {
  const job = bid.job_id
  if (!job?._id) return []
  const bidId = idOf(bid)
  const events = []
  // The API sends little about the job here, so events carry the bid's dates
  const add = (id, text, at) => events.push({ id: `${id}-${bidId}`, title: job.title, text, at, jobId: idOf(job) })

  if (bid.status === 'rejected') {
    add('bid-rejected', `The client chose another provider. Your bid was ${money(bid.amount)}.`, bid.updatedAt)
  }
  if (bid.status !== 'accepted') return events

  add('bid-accepted', `The client chose your bid of ${money(bid.amount)}.`, bid.accepted_date || bid.updatedAt)
  const stageText = {
    contract: 'You and the client both need to agree to the terms.',
    escrow: 'You both agreed to the terms. The client records the simulated payment next.',
    in_progress: 'The simulated payment is recorded. You can start work.',
    review: 'Your work is with the client for approval.',
    completed: 'The client approved your work. The job is finished.',
  }[job.workflow_stage]
  if (stageText) add(`stage-${job.workflow_stage}-provider`, stageText, bid.updatedAt)
  if (job.workflow_stage === 'dispute') add('dispute-provider', 'The client reported a problem with this job.', bid.updatedAt)
  return events
}

const forClient = (job) => {
  const jobId = idOf(job)
  const events = []
  const add = (id, text, at) => events.push({ id: `${id}-${jobId}`, title: job.title, text, at, jobId })

  if (!job.winning_bid_id) {
    if (job.status === 'closed' && job.bids_count > 0) {
      add('bids-opened', `${count(job.bids_count, 'bid')} opened on ${longDay(job.deadline)}. Choose a provider.`, job.deadline)
    }
    return events
  }
  const stageText = {
    contract: !job.contract_terms?.buyer_confirmed && 'Read the terms and agree to them.',
    escrow: 'You both agreed to the terms. Record the simulated payment so work can start.',
    in_progress: 'The simulated payment is recorded and the provider can work.',
    review: 'The provider finished the work. Check it and approve it.',
    completed: `Finished. The simulated payment was ${money(agreedPrice(job))}.`,
  }[job.workflow_stage]
  if (stageText) add(`stage-${job.workflow_stage}-client`, stageText, job.updatedAt)
  if (job.dispute_raised) add('dispute-client', 'You reported a problem with this job.', job.dispute_raised_at)
  return events
}

export const buildNotifications = ({ bids, jobs, userId }) =>
  [
    ...bids.flatMap(forProvider),
    ...jobs.filter((job) => sameId(job.owner_id, userId)).flatMap(forClient),
  ]
    .map((event) => ({ ...event, at: event.at || new Date(0).toISOString() }))
    .sort((a, b) => new Date(b.at) - new Date(a.at))
