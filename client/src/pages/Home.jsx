import { useCallback } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api'
import DemoButtons from '../components/DemoButtons'
import JobRow from '../components/JobRow'
import Page from '../components/Page'
import Price from '../components/Price'
import Sign from '../components/Sign'
import { Blocks, LoadError } from '../components/Status'
import { CATEGORIES } from '../lib/categories'
import { isoDay, shortDay } from '../lib/format'
import { byClosing, countByCategory, stillOpen } from '../lib/jobs'
import { useLoad } from '../lib/useLoad'
import '../styles/home.css'

const WEEK = 7 * 24 * 60 * 60 * 1000

const EXAMPLE = [
  { who: 'Your top price', amount: 950, look: 'top' },
  { who: 'Kofi', note: '4.2 stars', amount: 880 },
  { who: 'Adjoa', note: '4.9 stars, you choose this one', amount: 815, look: 'chosen' },
  { who: 'Yaw', note: '3.6 stars', amount: 790 },
]

const groupByDay = (jobs) => {
  const days = new Map()
  jobs.forEach((job) => {
    const day = isoDay(job.deadline)
    days.set(day, [...(days.get(day) || []), job])
  })
  return [...days.entries()]
}

export default function HomePage() {
  const load = useCallback(async () => {
    const { data } = await api.getJobs({ status: 'open', limit: 100 })
    return { jobs: data.jobs.filter(stillOpen).sort(byClosing), total: data.pagination.total }
  }, [])
  const { data, error, loading, retry } = useLoad(load)

  const jobs = data?.jobs || []
  const soon = jobs.filter((job) => new Date(job.deadline) - Date.now() < WEEK)
  const counts = countByCategory(jobs)

  const band = (
    <div className="hero">
      <div className="hero-text">
        <h1>Name your top price. Providers bid below it.</h1>
        <p>
          Post a job anywhere in Ghana. Bids stay sealed until your closing day
          <span className="wide-only">, then you choose on price, rating and plan</span>.
        </p>
        <DemoButtons />
      </div>
      <div className="hero-sign"><Sign job={jobs[0]} /></div>
    </div>
  )

  return (
    <Page band={band} className="home">
      <section className="section">
        <div className="section-head">
          <h2>Closing in the next seven days</h2>
          {data && <Link to="/browse">See all {data.total} open jobs</Link>}
        </div>
        {loading && <Blocks />}
        {error && <LoadError error={error} retry={retry} />}
        {data && soon.length === 0 && <p className="empty">Nothing closes this week. The other open jobs are still taking bids.</p>}
        {groupByDay(soon).map(([day, list]) => (
          <div key={day} className="day">
            <h3>{shortDay(day)}</h3>
            <div>{list.map((job) => <JobRow key={job._id} job={job} />)}</div>
          </div>
        ))}
      </section>

      <section className="categories">
        <h2>What do you need done?</h2>
        <div className="category-signs">
          {CATEGORIES.map((category) => (
            <Link key={category.value} to={`/browse?category=${encodeURIComponent(category.value)}`} className={`category-sign sign-${category.sign}`}>
              <strong>{category.label}</strong>
              {data && <span>{counts[category.value] || 'None'} open</span>}
            </Link>
          ))}
        </div>
      </section>

      <section className="section example">
        <div>
          <h2>The cheapest bid does not have to win</h2>
          <p>
            Say your polytank needs repair in Adenta and you will pay up to GH¢&nbsp;950. On closing day you see
            every bid next to its rating. You can pay a little more for someone you trust.
          </p>
          <p className="hint">Example figures.</p>
        </div>
        <div>
          {EXAMPLE.map((row) => (
            <div key={row.who} className={`example-row ${row.look || ''}`}>
              <span><strong>{row.who}</strong> {row.note}</span>
              <Price amount={row.amount} />
              <i style={{ width: `${(row.amount / EXAMPLE[0].amount) * 100}%` }} />
            </div>
          ))}
        </div>
      </section>
    </Page>
  )
}
