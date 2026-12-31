import { useCallback } from 'react'
import { Link, useParams } from 'react-router-dom'
import { api } from '../api'
import Page, { BandTitle } from '../components/Page'
import { Blocks, LoadError } from '../components/Status'
import { categoryLabel } from '../lib/categories'
import { count, monthYear, shortDay } from '../lib/format'
import { ratingOf, sameId } from '../lib/jobs'
import { useLoad } from '../lib/useLoad'
import { useAuthStore } from '../store'
import '../styles/profile.css'

const CHECKS = {
  national_id_verified: 'Identity checked',
  phone_verified: 'Phone number checked',
  background_check_cleared: 'Background check passed',
  skill_assessment_passed: 'Skills test passed',
  callback_guarantee_active: 'Comes back to fix faults',
  electrical_badge: 'Electrical licence',
}

export default function ProviderProfilePage() {
  const { userId } = useParams()
  const { user: me } = useAuthStore()
  const load = useCallback(async () => (await api.getUserProfile(userId)).data, [userId])
  const { data, error, loading, retry } = useLoad(load)

  if (!data) {
    return (
      <Page title="Profile" band={<BandTitle title={error ? 'This profile could not be opened' : 'One moment'} />}>
        <div className="section">
          {loading && <Blocks />}
          {error && <LoadError error={error} retry={retry} />}
        </div>
      </Page>
    )
  }

  const { user, provider_profile: profile, reviews, completedJobs } = data
  const isProvider = user.roles?.includes('seller')
  const rating = ratingOf(user)
  const place = [user.neighbourhood, user.city || profile?.city].filter(Boolean).join(', ')
  const checks = isProvider ? Object.entries(CHECKS).filter(([key]) => profile?.verification?.[key] === true) : []
  const facts = [
    place,
    rating ? `Rated ${rating} from ${count(user.reviews_count, 'review')}` : 'No reviews yet',
    isProvider && user.total_jobs_completed > 0 && `${count(user.total_jobs_completed, 'job')} done`,
  ]

  const band = (
    <BandTitle title={user.name} aside={data.is_sample && <span className="sample">Sample profile</span>}>
      <p>{facts.filter(Boolean).join('. ')}.</p>
      {sameId(user, me) && <p><Link to="/profile">Edit your profile</Link></p>}
    </BandTitle>
  )

  return (
    <Page title={user.name} band={band}>
      <div className="section profile">
        <div>
          {user.seller_profile?.bio && <p className="profile-bio">{user.seller_profile.bio}</p>}

          <h2>{reviews.length ? 'Reviews' : 'No reviews yet'}</h2>
          <div className="rows">
            {reviews.map((review) => (
              <article key={review._id} className="profile-review">
                <strong>{review.rating} out of 5</strong>
                <div>
                  {review.comment && <p>{review.comment}</p>}
                  <p className="hint">
                    {[review.reviewer_id?.name, review.job_id?.title, monthYear(review.createdAt)].filter(Boolean).join('. ')}
                  </p>
                </div>
              </article>
            ))}
          </div>

          {isProvider && completedJobs.length > 0 && (
            <>
              <h2>Finished jobs</h2>
              <ul className="plain-rows">
                {completedJobs.map((job) => (
                  <li key={job._id}>
                    <strong>{job.title}</strong>
                    <span>{[categoryLabel(job.category), shortDay(job.completion_date)].filter(Boolean).join('. ')}</span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>

        <aside>
          <dl className="facts">
            {profile?.skills?.length > 0 && <div><dt>Skills</dt><dd>{profile.skills.join(', ')}</dd></div>}
            {checks.length > 0 && (
              <div>
                <dt>{data.is_sample ? 'Checks, sample data' : 'Checks'}</dt>
                {checks.map(([key, label]) => <dd key={key}>{label}</dd>)}
              </div>
            )}
            <div><dt>Joined</dt><dd>{monthYear(user.createdAt)}</dd></div>
          </dl>
        </aside>
      </div>
    </Page>
  )
}
