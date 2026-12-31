import { Fragment, useState } from 'react'
import toast from 'react-hot-toast'
import { Link } from 'react-router-dom'
import { api } from '../../api'
import { errorText } from '../../lib/errors'
import { count, longDay, money } from '../../lib/format'
import { idOf, ratingOf } from '../../lib/jobs'
import Price from '../Price'
import { FormError } from '../Status'

const byPrice = (a, b) => a.amount - b.amount
const byRating = (a, b) => (ratingOf(b.seller_id) || 0) - (ratingOf(a.seller_id) || 0) || byPrice(a, b)

const heading = (bids) => {
  const prices = bids.map((bid) => bid.amount)
  const low = Math.min(...prices)
  const high = Math.max(...prices)
  return low === high
    ? `${count(bids.length, 'bid')}, at ${money(low)}`
    : `${count(bids.length, 'bid')}, from ${money(low)} to ${money(high)}`
}

export default function ChooseBid({ job, onChosen }) {
  const [sort, setSort] = useState('rating')
  const [asking, setAsking] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const bids = (job.bids || [])
    .filter((bid) => bid.status === 'pending')
    .sort(sort === 'price' ? byPrice : byRating)

  if (!bids.length) {
    return (
      <section className="choose">
        <h2>No bids arrived</h2>
        <p>Bidding closed on {longDay(job.deadline)}. A higher top price or a longer bidding time can bring more bids.</p>
        <Link to="/post-job" className="btn btn-red">Post a new job</Link>
      </section>
    )
  }

  const choose = async (bid) => {
    setBusy(true)
    setError('')
    try {
      await api.closeJob(job._id, { bid_id: bid._id })
      toast(`You chose ${bid.seller_id?.name}.`)
      await onChosen()
    } catch (err) {
      setError(errorText(err, 'Your choice was not saved. Please try again.'))
      setBusy(false)
    }
  }

  return (
    <section className="choose">
      <div className="list-head">
        <div>
          <h2>{heading(bids)}</h2>
          <p>{sort === 'price' ? 'Lowest price' : 'Highest rated'} first. Your choice is final.</p>
        </div>
        <label className="inline-select">
          Sort by
          <select value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="rating">Rating</option>
            <option value="price">Price</option>
          </select>
        </label>
      </div>
      <FormError>{error}</FormError>
      <table className="bids">
        <thead>
          <tr>
            <th scope="col">Provider</th><th scope="col">Plan</th><th scope="col">Time</th>
            <th scope="col">Rating</th><th scope="col">Bid</th><th scope="col">Decide</th>
          </tr>
        </thead>
        <tbody>
          {bids.map((bid, i) => {
            const provider = bid.seller_id || {}
            const under = Math.round(job.budget - bid.amount)
            const open = asking === bid._id
            return (
              <Fragment key={bid._id}>
                <tr className={open ? 'is-asking' : ''}>
                  <th scope="row" className="bid-who">
                    <Link to={`/providers/${idOf(provider)}`}>{provider.name || 'Provider'}</Link>
                    <small>{provider.total_jobs_completed > 0 ? `${count(provider.total_jobs_completed, 'job')} done` : 'New on BraFom'}</small>
                  </th>
                  <td className="bid-plan">
                    {bid.proposal?.category_detail || bid.note}
                    {bid.proposal?.milestone_plan && <small>{bid.proposal.milestone_plan}</small>}
                  </td>
                  <td className="bid-time">{bid.proposal?.timeline_days ? count(bid.proposal.timeline_days, 'day') : ''}</td>
                  <td className="bid-rating">
                    {ratingOf(provider)
                      ? <><strong>{ratingOf(provider)}</strong><span className="narrow-only"> stars</span></>
                      : 'No reviews'}
                  </td>
                  <td className="bid-price">
                    <Price amount={bid.amount} />
                    <small>{under > 0 ? `${under.toLocaleString('en-GB')} under` : 'At your top price'}</small>
                  </td>
                  <td className="bid-decide">
                    <button type="button" className={`btn ${i === 0 ? 'btn-red' : 'btn-plain'}`} aria-expanded={open} aria-label={`Choose ${provider.name}`} disabled={busy} onClick={() => setAsking(open ? '' : bid._id)}>
                      Choose
                    </button>
                  </td>
                </tr>
                {open && (
                  <tr className="bid-confirm">
                    <td colSpan="6">
                      <div className="confirm">
                        <p>Choose <strong>{provider.name}</strong> for <strong>{money(bid.amount)}</strong>? This is final, and the other bids are turned down.</p>
                        <button type="button" className="btn btn-red" disabled={busy} onClick={() => choose(bid)}>
                          {busy ? 'Saving' : `Yes, choose ${provider.name}`}
                        </button>
                        <button type="button" className="btn btn-plain" disabled={busy} onClick={() => setAsking('')}>Go back</button>
                      </div>
                    </td>
                  </tr>
                )}
              </Fragment>
            )
          })}
        </tbody>
      </table>
    </section>
  )
}
