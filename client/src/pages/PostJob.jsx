import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { api } from '../api'
import Field from '../components/Field'
import Page, { BandTitle } from '../components/Page'
import { FormError } from '../components/Status'
import { CATEGORIES, findCategory } from '../lib/categories'
import { errorText } from '../lib/errors'
import { isoDay, longDay } from '../lib/format'
import '../styles/post.css'

const DRAFT = 'brafom_post_draft'
const DAY = 24 * 60 * 60 * 1000
const inDays = (n) => isoDay(Date.now() + n * DAY)

// Bidding closes at 6 pm in Ghana, which is 18:00 UTC
const closingTime = (day) => `${day}T18:00:00.000Z`

const readDraft = () => {
  const empty = { category: '', title: '', description: '', location: '', closing: inDays(3), budget: '', requirements: '', details: {} }
  try {
    const saved = JSON.parse(localStorage.getItem(DRAFT)) || {}
    return { ...empty, ...saved, closing: saved.closing > isoDay(new Date()) ? saved.closing : empty.closing }
  } catch {
    return empty
  }
}

export default function PostJobPage() {
  const navigate = useNavigate()
  const [form, setForm] = useState(readDraft)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const category = findCategory(form.category)
  const fields = category?.fields || []
  const isDelivery = form.category === 'Delivery'

  useEffect(() => { localStorage.setItem(DRAFT, JSON.stringify(form)) }, [form])

  const set = (name) => (event) => setForm((f) => ({ ...f, [name]: event.target.value }))
  const setDetail = (name) => (event) => setForm((f) => ({ ...f, details: { ...f.details, [name]: event.target.value } }))

  const detail = (field) => (
    <Field key={field.name} label={field.label} type={field.type || 'text'} placeholder={field.placeholder} required maxLength="120"
      min={field.type === 'date' ? inDays(1) : field.type === 'number' ? 1 : undefined}
      value={form.details[field.name] || ''} onChange={setDetail(field.name)} />
  )

  const publish = async (event) => {
    event.preventDefault()
    setBusy(true)
    setError('')
    const details = Object.fromEntries(fields.map((f) => [f.name, (form.details[f.name] || '').trim()]))
    if (!isDelivery) details.location = form.location.trim()
    if (form.requirements.trim()) details.requirements = form.requirements.trim()
    try {
      const { data: job } = await api.createJob({
        title: form.title.trim(),
        description: form.description.trim(),
        category: form.category,
        budget: Number(form.budget),
        deadline: closingTime(form.closing),
        intake_details: details,
      })
      localStorage.removeItem(DRAFT)
      toast('Your job is open for bids.')
      navigate(`/jobs/${job._id}`)
    } catch (err) {
      setError(errorText(err, 'Your job was not posted. Please try again.'))
      setBusy(false)
    }
  }

  return (
    <Page title="Post a job" band={<BandTitle title="Post a job"><p>Say what you need and the most you will pay.</p></BandTitle>}>
      <form className="section post" onSubmit={publish}>
        <section>
          <h2>What</h2>
          <div>
            <fieldset className="category-choice">
              <legend>Category</legend>
              {CATEGORIES.map((c) => (
                <label key={c.value}>
                  <input type="radio" name="category" value={c.value} required checked={form.category === c.value} onChange={set('category')} />
                  <span>{c.label}</span>
                </label>
              ))}
            </fieldset>
            <Field label="Title" value={form.title} onChange={set('title')} required minLength="8" maxLength="80" placeholder="Repair a leaking polytank" />
            <Field label="Description" as="textarea" rows="6" value={form.description} onChange={set('description')} required minLength="40" maxLength="1000" hint="What is there now, what should be done, and what the price must include." />
            <div className="field-pair">{fields.filter((f) => f.part !== 'where').map(detail)}</div>
            <Field label="Anything providers must have (optional)" as="textarea" rows="2" maxLength="500" value={form.requirements} onChange={set('requirements')} />
          </div>
        </section>

        <section>
          <h2>Where and when</h2>
          <div>
            {!isDelivery && <Field label="Place" value={form.location} onChange={set('location')} required maxLength="80" placeholder="Adenta, Accra" />}
            <div className="field-pair">{fields.filter((f) => f.part === 'where').map(detail)}</div>
            <Field label="Closing day for bids" type="date" value={form.closing} min={inDays(1)} max={inDays(60)} onChange={set('closing')} required
              hint={form.closing ? `All bids open at 6 pm on ${longDay(form.closing)}. The date is fixed after the first bid.` : 'All bids open at 6 pm on this day.'} />
          </div>
        </section>

        <section>
          <h2>Top price</h2>
          <div>
            <Field label="The most you will pay (GH¢)" type="number" inputMode="decimal" min="50" step="any" value={form.budget} onChange={set('budget')} required hint="Everyone sees this price. Bids cannot be higher. The lowest is GH¢ 50." />
            <FormError>{error}</FormError>
            <button type="submit" className="btn btn-red btn-big" disabled={busy}>{busy ? 'Posting' : 'Post the job'}</button>
          </div>
        </section>
      </form>
    </Page>
  )
}
