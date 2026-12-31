import { useCallback, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { api } from '../api'
import BidPanel from '../components/job/BidPanel'
import ChooseBid from '../components/job/ChooseBid'
import JobDescription from '../components/job/JobDescription'
import WorkInProgress from '../components/job/WorkInProgress'
import Page, { BandTitle } from '../components/Page'
import { PriceBox } from '../components/Price'
import Envelopes from '../components/Envelopes'
import Steps from '../components/Steps'
import { Blocks, LoadError } from '../components/Status'
import { categoryLabel } from '../lib/categories'
import { count, longDay, shortDay } from '../lib/format'
import { agreedPrice, jobPlace, sameId } from '../lib/jobs'
import { useLoad } from '../lib/useLoad'
import { useAuthStore } from '../store'
import '../styles/job.css'

const LONGEST_TIMER = 24 * 60 * 60 * 1000

export default function JobPage() {
  const { id } = useParams()
  const { user } = useAuthStore()
  const load = useCallback(async () => (await api.getJob(id)).data, [id])
  const { data: job, error, loading, reload, retry } = useLoad(load)

  // The bids open while the page is open: fetch the job again at closing time
  const sealed = job?.bids_sealed
  const deadline = job?.deadline
  useEffect(() => {
    const wait = new Date(deadline) - Date.now()
    if (!sealed || !(wait < LONGEST_TIMER)) return undefined
    const timer = setTimeout(reload, Math.max(wait, 0) + 1500)
    return () => clearTimeout(timer)
  }, [sealed, deadline, reload])

  if (!job) {
    return (
      <Page title="Job" band={<BandTitle title={error ? 'This job could not be opened' : 'One moment'} />}>
        <div className="section">
          {loading && <Blocks />}
          {error && <LoadError error={error} retry={retry} />}
        </div>
      </Page>
    )
  }

  const isOwner = sameId(job.owner_id, user)
  const winner = job.winning_bid_id
  const isWinner = sameId(winner?.seller_id, user)
  const choosing = isOwner && !winner && !job.bids_sealed
  const working = winner && (isOwner || isWinner)
  const closing = `${job.bids_sealed ? 'Closes' : 'Closed'} ${shortDay(job.deadline)}`

  const band = (
    <BandTitle
      title={job.title}
      aside={working
        ? <PriceBox label="Agreed price" amount={agreedPrice(job)} />
        : <PriceBox label={isOwner ? 'Your top price' : 'Top price'} amount={job.budget} />}
    >
      <p>{[jobPlace(job), categoryLabel(job.category), closing].filter(Boolean).join('. ')}.</p>
    </BandTitle>
  )

  return (
    <Page title={job.title} band={band}>
      <div className="section">
        {(isOwner || working) && <Steps job={job} />}
        {choosing && <ChooseBid job={job} onChosen={reload} />}
        {working && <WorkInProgress job={job} isOwner={isOwner} onChange={reload} />}
        <div className={working || choosing ? 'job-more' : 'job-columns'}>
          <JobDescription job={job} />
          {!working && !choosing && (
            <aside>
              {job.bids_sealed && (
                <div className="sealed">
                  <Envelopes
                    bids={job.bids_count}
                    label={job.bids_count
                      ? `${count(job.bids_count, 'sealed bid')}, to open on ${longDay(job.deadline)}`
                      : `No bids yet. Bidding closes on ${longDay(job.deadline)}`}
                  />
                </div>
              )}
              <BidPanel job={job} isOwner={isOwner} onChange={reload} />
            </aside>
          )}
        </div>
      </div>
    </Page>
  )
}
