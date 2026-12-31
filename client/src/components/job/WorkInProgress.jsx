import { useState } from 'react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import { api } from '../../api'
import { errorText } from '../../lib/errors'
import { isoDay, longDay, money, shortDay } from '../../lib/format'
import { agreedPrice, idOf } from '../../lib/jobs'
import Field from '../Field'
import { FormError } from '../Status'
import Reviews from './Reviews'

// Notes the server adds about the payment. The page says this in its own words.
const isPaymentNote = ({ message = '' }) => /^(Auto-released|Buyer approved)/.test(message)

function TermsForm({ job, act, busy }) {
  const terms = job.contract_terms || {}
  const save = (event) => {
    event.preventDefault()
    const form = Object.fromEntries(new FormData(event.currentTarget))
    act(() => api.updateContractDraft(job._id, {
      scope: form.scope.trim(),
      agreed_price: Number(form.agreed_price),
      ...(form.deadline ? { deadline: form.deadline } : {}),
    }), 'The new terms are saved. You both need to agree to them.')
  }
  return (
    <details className="more-actions">
      <summary>Change the terms</summary>
      <form onSubmit={save}>
        <Field label="Work to be done" name="scope" as="textarea" rows="4" minLength="10" maxLength="5000" required defaultValue={terms.scope || job.description} />
        <div className="field-pair">
          <Field label="Finish by" name="deadline" type="date" min={isoDay(new Date())} defaultValue={finishDay(job) ? isoDay(terms.deadline) : ''} />
          <Field label="Agreed price (GH¢)" name="agreed_price" type="number" step="any" min={job.winning_bid_id?.amount || 50} required defaultValue={agreedPrice(job)} hint="Not below the bid you chose" />
        </div>
        <button type="submit" className="btn btn-plain" disabled={busy}>Save the terms</button>
      </form>
    </details>
  )
}

// Until someone sets one, the server fills in the closing day of the bidding
const finishDay = (job) => {
  const day = job.contract_terms?.deadline
  return day && isoDay(day) !== isoDay(job.deadline) ? day : null
}

function ReasonForm({ summary, label, button, onSend, busy }) {
  return (
    <details className="more-actions">
      <summary>{summary}</summary>
      <form onSubmit={(e) => { e.preventDefault(); onSend(new FormData(e.currentTarget).get('reason').trim()) }}>
        <Field label={label} name="reason" as="textarea" rows="3" maxLength="1500" required />
        <button type="submit" className="btn btn-plain" disabled={busy}>{button}</button>
      </form>
    </details>
  )
}

function Contract({ job, isOwner, act, busy }) {
  const { buyer_confirmed: client, seller_confirmed: provider } = job.contract_terms || {}
  const mine = isOwner ? client : provider
  return (
    <>
      <h2>{mine ? `Waiting for the ${isOwner ? 'provider' : 'client'} to agree` : 'Agree to the terms'}</h2>
      <p>Work starts after you both agree and the client records the simulated payment.</p>
      <ul className="agreements">
        <li>The client <strong>{client ? 'has agreed' : 'has not agreed yet'}</strong>.</li>
        <li>The provider <strong>{provider ? 'has agreed' : 'has not agreed yet'}</strong>.</li>
      </ul>
      {!mine && (
        <button type="button" className="btn btn-red btn-big" disabled={busy} onClick={() => act(() => api.confirmContract(job._id), 'You agreed to the terms.')}>
          Agree to the terms
        </button>
      )}
      {isOwner && <TermsForm key={job.updatedAt} job={job} act={act} busy={busy} />}
    </>
  )
}

function Payment({ job, isOwner, act, busy }) {
  if (!isOwner) {
    return (
      <>
        <h2>Waiting for the simulated payment</h2>
        <p>The client records it next. Then you can start work.</p>
      </>
    )
  }
  return (
    <>
      <h2>Record the simulated payment</h2>
      <p>This marks {money(agreedPrice(job))} as paid so work can start. No card is charged and no money moves.</p>
      <button type="button" className="btn btn-red btn-big" disabled={busy} onClick={() => act(() => api.depositEscrow(job._id), 'The simulated payment is recorded.')}>
        Record simulated payment
      </button>
    </>
  )
}

function Working({ job, isOwner, act, busy }) {
  if (isOwner) {
    return (
      <>
        <h2>The work is under way</h2>
        <p>The provider marks it as finished, then you check it. The simulated payment is recorded.</p>
      </>
    )
  }
  const send = (event) => {
    event.preventDefault()
    const note = new FormData(event.currentTarget).get('note').trim()
    act(() => api.submitWork(job._id, { note }), 'Sent to the client for approval.')
  }
  return (
    <form onSubmit={send}>
      <h2>Do the work, then mark it as finished</h2>
      <p>The simulated payment is recorded. The client has 48 hours to check your work.</p>
      <Field label="What did you deliver? (optional)" name="note" as="textarea" rows="3" maxLength="3000" />
      <button type="submit" className="btn btn-red btn-big" disabled={busy}>Mark as finished</button>
    </form>
  )
}

function Approval({ job, isOwner, act, busy }) {
  return (
    <>
      <h2>{isOwner ? 'Check the finished work' : 'The client is checking your work'}</h2>
      {job.review_deadline && (
        <p>Without an answer by {shortDay(job.review_deadline)}, the work counts as approved and the simulated payment is released.</p>
      )}
      {job.deliverable_note && <blockquote>{job.deliverable_note}</blockquote>}
      {isOwner && (
        <>
          <button type="button" className="btn btn-red btn-big" disabled={busy} onClick={() => act(() => api.approveWork(job._id), 'Approved. The simulated payment is released.')}>
            Approve and release simulated payment
          </button>
          {!job.revision_rounds_used && (
            <ReasonForm summary="Ask for a correction" label="What needs to change?" button="Send the request" busy={busy}
              onSend={(reason) => act(() => api.requestRevision(job._id, { reason }), 'Your request is sent. You can ask once.')} />
          )}
          <ReasonForm summary="Report a problem" label="What went wrong?" button="Report the problem" busy={busy}
            onSend={(reason) => act(() => api.raiseDispute(job._id, { reason }), 'The problem is reported.')} />
        </>
      )}
    </>
  )
}

function Problem({ job }) {
  return (
    <>
      <h2>A problem was reported</h2>
      <p>The client reported this on {longDay(job.dispute_raised_at)}. The job stops here, because this demo has nobody to settle it.</p>
      <blockquote>{job.dispute_reason}</blockquote>
    </>
  )
}

function Finished({ job, isOwner }) {
  return (
    <>
      <h2>Finished on {longDay(job.completion_date)}</h2>
      <p>The work is approved and the simulated payment of {money(agreedPrice(job))} is released.</p>
      <Reviews job={job} isOwner={isOwner} />
    </>
  )
}

const STAGES = {
  contract: Contract,
  escrow: Payment,
  in_progress: Working,
  review: Approval,
  dispute: Problem,
  completed: Finished,
}

export default function WorkInProgress({ job, isOwner, onChange }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const Stage = STAGES[job.workflow_stage] || Contract
  const provider = job.winning_bid_id.seller_id
  const other = isOwner ? provider : job.owner_id
  const notes = (job.progress_updates || []).filter((note) => !isPaymentNote(note))

  const act = async (action, done) => {
    setBusy(true)
    setError('')
    try {
      await action()
      toast(done)
      await onChange()
    } catch (err) {
      setError(errorText(err))
    }
    setBusy(false)
  }

  return (
    <div className="job-columns work">
      <section className="work-now">
        <Stage job={job} isOwner={isOwner} act={act} busy={busy} />
        <FormError>{error}</FormError>
      </section>
      <aside>
        <h2>The terms</h2>
        <dl className="facts">
          <div><dt>{isOwner ? 'Provider' : 'Client'}</dt><dd><Link to={`/providers/${idOf(other)}`}>{other?.name}</Link></dd></div>
          <div><dt>Agreed price</dt><dd>{money(agreedPrice(job))}</dd></div>
          <div><dt>Finish by</dt><dd>{shortDay(finishDay(job)) || 'Not set'}</dd></div>
          <div>
            <dt>Payment, simulated</dt>
            <dd>{job.escrow_released ? 'Released' : job.escrow_deposited_at ? 'Recorded' : 'Not recorded yet'}</dd>
          </div>
          {job.contract_terms?.scope && job.contract_terms.scope !== job.description && (
            <div><dt>Work to be done</dt><dd>{job.contract_terms.scope}</dd></div>
          )}
          {notes.map((note) => (
            <div key={note._id || note.createdAt}><dt>{shortDay(note.createdAt)}</dt><dd>{note.message}</dd></div>
          ))}
        </dl>
      </aside>
    </div>
  )
}
