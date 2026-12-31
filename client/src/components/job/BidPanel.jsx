import { useState } from 'react'
import toast from 'react-hot-toast'
import { Link } from 'react-router-dom'
import { api } from '../../api'
import { findCategory } from '../../lib/categories'
import { errorText } from '../../lib/errors'
import { count, longDay, money } from '../../lib/format'
import { sameId } from '../../lib/jobs'
import { useAuthStore } from '../../store'
import Field from '../Field'
import Price from '../Price'
import { FormError } from '../Status'

const MIN_BID = 50

function BidForm({ job, onChange }) {
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const send = async (event) => {
    event.preventDefault()
    const form = Object.fromEntries(new FormData(event.currentTarget))
    setBusy(true)
    setError('')
    try {
      await api.submitBid({
        job_id: job._id,
        amount: Number(form.amount),
        note: form.note.trim(),
        proposal: {
          timeline_days: Number(form.timeline_days),
          category_detail: form.category_detail.trim(),
          milestone_plan: form.milestone_plan.trim(),
          supervision_plan: form.supervision_plan.trim(),
        },
      })
      toast('Your bid is sealed and sent.')
      await onChange()
    } catch (err) {
      setError(errorText(err, 'Your bid was not sent. Please try again.'))
      setBusy(false)
    }
  }

  return (
    <form onSubmit={send} className="bid-form">
      <h2>Send a sealed bid</h2>
      <p>Nobody can read it before {longDay(job.deadline)}, not even the client.</p>
      <div className="field-pair">
        <Field label="Your price (GH¢)" name="amount" type="number" inputMode="decimal" step="any" min={MIN_BID} max={job.budget} required hint={`From ${money(MIN_BID)} to ${money(job.budget)}`} />
        <Field label="Days needed" name="timeline_days" type="number" inputMode="numeric" min="1" step="1" required />
      </div>
      <Field label="Your plan" name="category_detail" as="textarea" rows="3" maxLength="500" required hint={findCategory(job.category)?.planHint} />
      <Field label="The steps, in order" name="milestone_plan" as="textarea" rows="2" maxLength="800" required placeholder="Inspect, repair, test, hand over" />
      <Field label="How will you keep the client informed?" name="supervision_plan" as="textarea" rows="2" maxLength="500" required />
      <Field label="Anything else (optional)" name="note" as="textarea" rows="2" maxLength="1000" />
      <FormError>{error}</FormError>
      <button type="submit" className="btn btn-red btn-big" disabled={busy}>{busy ? 'Sending' : 'Send sealed bid'}</button>
    </form>
  )
}

const STATUS_TEXT = {
  accepted: 'The client chose your bid.',
  rejected: 'The client chose another provider.',
  withdrawn: 'You withdrew this bid.',
}

function OwnBid({ job, bid, onChange }) {
  const [asking, setAsking] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const waiting = job.bids_sealed ? `Sealed until ${longDay(job.deadline)}.` : 'Bidding has closed. The client is choosing.'

  const withdraw = async () => {
    setBusy(true)
    setError('')
    try {
      await api.withdrawBid(bid._id)
      toast('Your bid is withdrawn.')
      await onChange()
    } catch (err) {
      setError(errorText(err))
    }
    setBusy(false)
    setAsking(false)
  }

  return (
    <div>
      <h2>Your bid</h2>
      <p><Price amount={bid.amount} className="price-large" /></p>
      <p><strong>{STATUS_TEXT[bid.status] || waiting}</strong></p>
      <dl className="facts">
        {bid.proposal?.timeline_days && <div><dt>Time</dt><dd>{count(bid.proposal.timeline_days, 'day')}</dd></div>}
        {bid.proposal?.category_detail && <div><dt>Plan</dt><dd>{bid.proposal.category_detail}</dd></div>}
        {bid.proposal?.milestone_plan && <div><dt>Steps</dt><dd>{bid.proposal.milestone_plan}</dd></div>}
      </dl>
      <FormError>{error}</FormError>
      {bid.status === 'pending' && job.bids_sealed && (asking ? (
        <div className="confirm">
          <p>Withdraw your bid of {money(bid.amount)}? You cannot bid on this job again.</p>
          <button type="button" className="btn btn-red" disabled={busy} onClick={withdraw}>Withdraw it</button>
          <button type="button" className="btn btn-plain" onClick={() => setAsking(false)}>Keep it</button>
        </div>
      ) : (
        <button type="button" className="btn btn-plain" onClick={() => setAsking(true)}>Withdraw this bid</button>
      ))}
    </div>
  )
}

export default function BidPanel({ job, isOwner, onChange }) {
  const { user, isAuthenticated } = useAuthStore()
  const ownBid = (job.bids || []).find((bid) => sameId(bid.seller_id, user))

  if (isOwner) {
    return <p>You posted this job. You can read and compare the bids from {longDay(job.deadline)}.</p>
  }
  if (ownBid) return <OwnBid job={job} bid={ownBid} onChange={onChange} />
  if (!job.bids_sealed) {
    return (
      <div>
        <h2>Bidding has closed</h2>
        <p>{job.winning_bid_id ? 'The client has chosen a provider.' : 'The client has not chosen a provider yet.'}</p>
        <Link to="/browse">See the open jobs</Link>
      </div>
    )
  }
  if (!isAuthenticated) {
    return (
      <div>
        <h2>Want this job?</h2>
        <p>Sign in with a provider account to send a sealed bid.</p>
        <Link to="/login" state={{ from: `/jobs/${job._id}` }} className="btn btn-red btn-big">Sign in to bid</Link>
      </div>
    )
  }
  return user?.roles?.includes('seller') ? <BidForm job={job} onChange={onChange} /> : null
}
