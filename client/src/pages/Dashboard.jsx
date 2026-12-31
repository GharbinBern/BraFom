import { useCallback } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api'
import JobRow from '../components/JobRow'
import Page, { BandTitle } from '../components/Page'
import { Blocks, LoadError } from '../components/Status'
import { count, longDay, money } from '../lib/format'
import { agreedPrice, byClosing, sameId, stillOpen } from '../lib/jobs'
import { useLoad } from '../lib/useLoad'
import { useAuthStore, usePreferencesStore, useRole } from '../store'
import '../styles/dashboard.css'

function Group({ title, children, empty }) {
  const rows = [children].flat().filter(Boolean)
  if (!rows.length && !empty) return null
  return (
    <section className="group">
      <h2>{title}</h2>
      {rows.length ? <div className="rows">{rows}</div> : <div className="empty">{empty}</div>}
    </section>
  )
}

const Next = ({ children }) => <span className="next-step">{children}</span>

/* The client's side */

const CLIENT_NEXT = {
  contract: (job) => (job.contract_terms?.buyer_confirmed ? 'Waiting for the provider to agree' : 'Agree to the terms'),
  escrow: () => 'Record the simulated payment',
  in_progress: () => 'The provider is working',
  review: () => 'Check the finished work',
  dispute: () => 'You reported a problem',
}
const clientMustAct = (job) =>
  ['escrow', 'review'].includes(job.workflow_stage) ||
  (job.workflow_stage === 'contract' && !job.contract_terms?.buyer_confirmed)

const splitClientJobs = (jobs) => {
  const ended = (job) => job.status === 'completed'
  const undecided = jobs.filter((job) => !job.winning_bid_id && !ended(job) && !stillOpen(job))
  return {
    waiting: undecided.filter((job) => job.bids_count > 0),
    empty: undecided.filter((job) => !job.bids_count),
    open: jobs.filter(stillOpen).sort(byClosing),
    working: jobs.filter((job) => job.winning_bid_id && !ended(job)),
    finished: jobs.filter(ended),
  }
}

const clientHeadline = ({ waiting, working }) => {
  if (waiting.length) return `${count(waiting.length, 'job')} ${waiting.length === 1 ? 'is' : 'are'} waiting for your choice`
  const mine = working.filter(clientMustAct)
  if (mine.length) return `${count(mine.length, 'job')} ${mine.length === 1 ? 'needs' : 'need'} your next step`
  return 'Nothing is waiting for you'
}

function ClientGroups({ jobs }) {
  const { waiting, empty, open, working, finished } = splitClientJobs(jobs)
  const paid = finished.reduce((sum, job) => sum + agreedPrice(job), 0)
  return (
    <>
      <Group title="Waiting for your choice">
        {waiting.map((job) => <JobRow key={job._id} job={job} note={<Next>Compare {count(job.bids_count, 'bid')}</Next>} />)}
      </Group>
      <Group title="Open jobs" empty={<p>You have no open jobs. <Link to="/post-job">Post a job</Link></p>}>
        {open.map((job) => <JobRow key={job._id} job={job} closing />)}
      </Group>
      <Group title="Work in progress">
        {working.map((job) => (
          <JobRow key={job._id} job={job} price={agreedPrice(job)} note={<Next>{CLIENT_NEXT[job.workflow_stage]?.(job)}</Next>} />
        ))}
      </Group>
      <Group title="Finished">
        {finished.map((job) => <JobRow key={job._id} job={job} price={agreedPrice(job)} note={`Finished ${longDay(job.completion_date)}`} />)}
      </Group>
      {paid > 0 && <p className="total">You have made <strong>{money(paid)}</strong> in simulated payments for finished jobs.</p>}
      <Group title="Closed without bids">
        {empty.map((job) => <JobRow key={job._id} job={job} note={`Closed ${longDay(job.deadline)}`} />)}
      </Group>
    </>
  )
}

/* The provider's side */

const PROVIDER_NEXT = {
  contract: 'Check the terms',
  escrow: 'Waiting for the simulated payment',
  in_progress: 'Do the work, then mark it as finished',
  review: 'The client is checking your work',
  dispute: 'The client reported a problem',
}

const splitBids = (bids) => {
  const known = bids.filter((bid) => bid.job_id?._id)
  const accepted = known.filter((bid) => bid.status === 'accepted')
  return {
    waiting: known.filter((bid) => bid.status === 'pending'),
    working: accepted.filter((bid) => bid.job_id.status !== 'completed'),
    finished: accepted.filter((bid) => bid.job_id.status === 'completed'),
  }
}

const providerHeadline = ({ waiting, working }) => {
  const mine = working.filter((bid) => ['contract', 'in_progress'].includes(bid.job_id.workflow_stage))
  if (mine.length) return `${count(mine.length, 'job')} ${mine.length === 1 ? 'needs' : 'need'} your attention`
  if (waiting.length) return `${count(waiting.length, 'bid')} ${waiting.length === 1 ? 'is' : 'are'} waiting for an answer`
  return 'No bids are waiting'
}

function ProviderGroups({ bids, openJobs, user }) {
  const { waiting, working, finished } = splitBids(bids)
  const categories = new Set([user?.primaryCategory, ...bids.map((bid) => bid.job_id?.category)])
  const matching = openJobs
    .filter((job) => categories.has(job.category) && !sameId(job.owner_id, user))
    .filter((job) => !bids.some((bid) => sameId(bid.job_id, job)))
    .sort(byClosing)
    .slice(0, 5)
  const earned = finished.reduce((sum, bid) => sum + bid.amount, 0)
  const row = (bid, note) => <JobRow key={bid._id} job={bid.job_id} price={bid.amount} note={note} />

  return (
    <>
      <Group title="Bids waiting" empty={<p>You have no bids waiting. <Link to="/browse">See the open jobs</Link></p>}>
        {waiting.map((bid) => row(bid, stillOpen(bid.job_id) ? `Opens on ${longDay(bid.job_id.deadline)}` : 'The client is choosing'))}
      </Group>
      <Group title="Work in progress">
        {working.map((bid) => row(bid, <Next>{PROVIDER_NEXT[bid.job_id.workflow_stage]}</Next>))}
      </Group>
      <Group title="Open jobs in your categories" empty={<p>Nothing is open in your categories. <Link to="/browse">See every open job</Link></p>}>
        {matching.map((job) => (
          <JobRow key={job._id} job={job} closing note={job.category === user?.primaryCategory ? 'In your category' : 'You have bid in this category'} />
        ))}
      </Group>
      <Group title="Finished">{finished.map((bid) => row(bid, 'Approved by the client'))}</Group>
      {earned > 0 && <p className="total">You have received <strong>{money(earned)}</strong> in simulated payments for finished jobs.</p>}
    </>
  )
}

export default function DashboardPage() {
  const { user } = useAuthStore()
  const setActiveRole = usePreferencesStore((state) => state.setActiveRole)
  const role = useRole()
  const userId = user?._id
  const hasBoth = user?.roles?.includes('buyer') && user.roles.includes('seller')

  const load = useCallback(async () => {
    if (role === 'buyer') {
      const { data } = await api.getJobs({ owner: userId, status: 'all', limit: 100 })
      return { role, jobs: data.jobs }
    }
    const [bids, jobs] = await Promise.all([api.getMyBids(), api.getJobs({ status: 'open', limit: 100 })])
    return { role, bids: bids.data, openJobs: jobs.data.jobs.filter(stillOpen) }
  }, [role, userId])
  const { data, error, loading, retry } = useLoad(load)

  const ready = data?.role === role
  const headline = !ready ? 'Dashboard' : role === 'buyer'
    ? clientHeadline(splitClientJobs(data.jobs))
    : providerHeadline(splitBids(data.bids))

  const band = (
    <BandTitle
      title={headline}
      aside={hasBoth && (
        <div className="role-switch" role="group" aria-label="Show the dashboard for">
          <button type="button" aria-pressed={role === 'buyer'} onClick={() => setActiveRole('buyer')}>Client</button>
          <button type="button" aria-pressed={role === 'seller'} onClick={() => setActiveRole('seller')}>Provider</button>
        </div>
      )}
    >
      <p>{user?.name}, {role === 'buyer' ? 'client' : 'provider'} account.</p>
    </BandTitle>
  )

  return (
    <Page title="Dashboard" band={band}>
      <div className="section">
        {loading && <Blocks rows={5} />}
        {error && <LoadError error={error} retry={retry} />}
        {ready && (role === 'buyer'
          ? <ClientGroups jobs={data.jobs} />
          : <ProviderGroups bids={data.bids} openJobs={data.openJobs} user={user} />)}
      </div>
    </Page>
  )
}
