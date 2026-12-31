import { useCallback, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { api } from '../api'
import Field from '../components/Field'
import JobRow from '../components/JobRow'
import Page, { BandTitle } from '../components/Page'
import { Blocks, LoadError } from '../components/Status'
import { CATEGORIES } from '../lib/categories'
import { count } from '../lib/format'
import { byClosing, countByCategory, jobPlace, stillOpen } from '../lib/jobs'
import { useLoad } from '../lib/useLoad'
import '../styles/browse.css'

const PAGE = 12
const DAY = 24 * 60 * 60 * 1000

const SORTS = {
  closing: { label: 'Closing soonest', compare: byClosing },
  newest: { label: 'Newest first', compare: (a, b) => new Date(b.createdAt) - new Date(a.createdAt) },
  high: { label: 'Highest top price', compare: (a, b) => b.budget - a.budget },
  low: { label: 'Lowest top price', compare: (a, b) => a.budget - b.budget },
}

export default function BrowsePage() {
  const [params, setParams] = useSearchParams()
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [shown, setShown] = useState(PAGE)

  const load = useCallback(async () => {
    const { data } = await api.getJobs({ status: 'open', limit: 100 })
    return data.jobs.filter(stillOpen)
  }, [])
  const { data: jobs, error, loading, retry } = useLoad(load)

  const categories = params.getAll('category')
  const search = params.get('q') || ''
  const place = params.get('place') || ''
  const within = params.get('within') || ''
  const sort = SORTS[params.get('sort')] ? params.get('sort') : 'closing'
  const active = categories.length + [place, within].filter(Boolean).length

  const change = (edit) => {
    const next = new URLSearchParams(params)
    edit(next)
    setParams(next, { replace: true })
    setShown(PAGE)
  }
  const setOne = (key, value) => change((next) => (value ? next.set(key, value) : next.delete(key)))
  const toggleCategory = (value) => change((next) => {
    const rest = categories.filter((c) => c !== value)
    next.delete('category')
    if (rest.length === categories.length) rest.push(value)
    rest.forEach((c) => next.append('category', c))
  })

  const counts = useMemo(() => countByCategory(jobs || []), [jobs])
  const words = search.trim().toLowerCase()
  const results = (jobs || [])
    .filter((job) => !categories.length || categories.includes(job.category))
    .filter((job) => !place || jobPlace(job).toLowerCase().includes(place.trim().toLowerCase()))
    .filter((job) => !within || new Date(job.deadline) - Date.now() < Number(within) * DAY)
    .filter((job) => !words || `${job.title} ${job.description}`.toLowerCase().includes(words))
    .sort(SORTS[sort].compare)

  return (
    <Page title="Open jobs" band={<BandTitle title="Open jobs"><p>Every bid is sealed until the job closes.</p></BandTitle>}>
      <div className="browse">
        <button type="button" className="btn btn-plain filter-toggle" aria-expanded={filtersOpen} onClick={() => setFiltersOpen(!filtersOpen)}>
          Filter{active ? ` (${active})` : ''}
        </button>

        <form className={`filters ${filtersOpen ? 'is-open' : ''}`} onSubmit={(e) => { e.preventDefault(); setFiltersOpen(false) }}>
          <Field label="Search" type="search" value={search} placeholder="Polytank" onChange={(e) => setOne('q', e.target.value)} />
          <fieldset>
            <legend>Category</legend>
            {CATEGORIES.map((c) => (
              <label key={c.value} className="check">
                <input type="checkbox" checked={categories.includes(c.value)} onChange={() => toggleCategory(c.value)} />
                {c.label}
                {jobs && <span>{counts[c.value]}</span>}
              </label>
            ))}
          </fieldset>
          <Field label="Place" value={place} placeholder="Kumasi" onChange={(e) => setOne('place', e.target.value)} />
          <Field label="Closing" as="select" value={within} onChange={(e) => setOne('within', e.target.value)}>
            <option value="">Any day</option>
            <option value="1">In the next 24 hours</option>
            <option value="3">In the next 3 days</option>
            <option value="7">In the next 7 days</option>
          </Field>
          <button type="submit" className="btn btn-ink filters-done">Show {count(results.length, 'job')}</button>
        </form>

        <section aria-label="Jobs">
          <div className="list-head">
            <h2>{jobs ? count(results.length, 'job') : 'Jobs'}</h2>
            <label className="inline-select">
              Sort by
              <select value={sort} onChange={(e) => setOne('sort', e.target.value === 'closing' ? '' : e.target.value)}>
                {Object.entries(SORTS).map(([key, { label }]) => <option key={key} value={key}>{label}</option>)}
              </select>
            </label>
          </div>
          {loading && <Blocks rows={6} />}
          {error && <LoadError error={error} retry={retry} />}
          {jobs && results.length === 0 && (
            <div className="empty">
              <p>No open job matches these filters.</p>
              <Link to="/browse">Clear the filters</Link>
            </div>
          )}
          <div className="rows">
            {results.slice(0, shown).map((job) => <JobRow key={job._id} job={job} closing description />)}
          </div>
          {results.length > shown && (
            <button type="button" className="btn btn-plain" onClick={() => setShown(shown + PAGE)}>
              Show {Math.min(PAGE, results.length - shown)} more
            </button>
          )}
        </section>
      </div>
    </Page>
  )
}
