import { useCallback, useState } from 'react'
import { api } from '../../api'
import { errorText } from '../../lib/errors'
import { sameId } from '../../lib/jobs'
import { useLoad } from '../../lib/useLoad'
import { useAuthStore } from '../../store'
import Field from '../Field'
import { FormError } from '../Status'

export default function Reviews({ job, isOwner }) {
  const { user } = useAuthStore()
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const load = useCallback(async () => (await api.getJobReview(job._id)).data, [job._id])
  const { data: reviews, reload } = useLoad(load)

  if (!reviews) return null
  const mine = reviews.some((review) => sameId(review.reviewer_id, user))

  const send = async (event) => {
    event.preventDefault()
    const form = Object.fromEntries(new FormData(event.currentTarget))
    setBusy(true)
    setError('')
    try {
      await api.createReview({ job_id: job._id, rating: Number(form.rating), comment: form.comment.trim() })
      await reload()
    } catch (err) {
      setError(errorText(err, 'Your review was not saved. Please try again.'))
    }
    setBusy(false)
  }

  return (
    <>
      {reviews.map((review) => (
        <div key={review._id} className="review">
          <strong>{review.reviewer_id?.name} gave {review.rating} out of 5</strong>
          {review.comment && <p>{review.comment}</p>}
        </div>
      ))}
      {!mine && (
        <form onSubmit={send} className="review-form">
          <h3>Rate the {isOwner ? 'provider' : 'client'}</h3>
          <fieldset className="rating-choice">
            <legend>From 1, poor, to 5, excellent</legend>
            {[1, 2, 3, 4, 5].map((n) => (
              <label key={n}><input type="radio" name="rating" value={n} required /><span>{n}</span></label>
            ))}
          </fieldset>
          <Field label="Comment (optional)" name="comment" as="textarea" rows="3" maxLength="2000" />
          <FormError>{error}</FormError>
          <button type="submit" className="btn btn-red" disabled={busy}>Send review</button>
        </form>
      )}
    </>
  )
}
