import { useCallback, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { api } from '../api'
import Field from '../components/Field'
import Page, { BandTitle } from '../components/Page'
import { Blocks, FormError, LoadError } from '../components/Status'
import { CATEGORIES } from '../lib/categories'
import { errorText } from '../lib/errors'
import { useLoad } from '../lib/useLoad'
import { useAuthStore } from '../store'
import '../styles/auth.css'

export default function SettingsPage() {
  const navigate = useNavigate()
  const { user, setUser, logout } = useAuthStore()
  const userId = user?._id
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    const [me, profile] = await Promise.all([api.getMe(), api.getUserProfile(userId)])
    return { me: me.data, skills: profile.data.provider_profile.skills }
  }, [userId])
  const { data, error: loadError, loading, retry } = useLoad(load)
  const isProvider = data?.me.roles.includes('seller')

  const save = async (event) => {
    event.preventDefault()
    const form = Object.fromEntries(new FormData(event.currentTarget))
    setBusy(true)
    setError('')
    try {
      const { data: saved } = await api.updateMyProfile({
        ...form,
        // The server clears the skills when they are missing, so always send them
        skills: isProvider ? form.skills.split(',').map((s) => s.trim()).filter(Boolean) : data.skills,
      })
      setUser(saved.user)
      toast('Saved.')
    } catch (err) {
      setError(errorText(err, 'Your changes were not saved. Please check the form.'))
    }
    setBusy(false)
  }

  const signOut = () => {
    logout()
    navigate('/')
  }

  const band = (
    <BandTitle title="Your account" aside={<button type="button" className="btn btn-on-teal" onClick={signOut}>Sign out</button>}>
      <p><Link to={`/providers/${userId}`}>See your public profile</Link></p>
    </BandTitle>
  )

  return (
    <Page title="Your account" band={band}>
      <div className="section">
        {loading && <Blocks />}
        {loadError && <LoadError error={loadError} retry={retry} />}
        {data && (
          <form className="auth" onSubmit={save}>
            <Field label="Name" name="name" defaultValue={data.me.name} required maxLength="140" />
            <Field label="Email" name="email" type="email" defaultValue={data.me.email} required hint="Not shown on your public profile." />
            <Field label="Phone" name="phone" type="tel" defaultValue={data.me.phone} maxLength="40" hint="Not shown on your public profile." />
            <div className="field-pair">
              <Field label="Town or city" name="city" defaultValue={data.me.city} maxLength="80" />
              <Field label="Area" name="neighbourhood" defaultValue={data.me.neighbourhood} maxLength="80" />
            </div>
            <Field label="About you" name="about" as="textarea" rows="4" defaultValue={data.me.seller_profile?.bio} maxLength="1200" />
            {isProvider && (
              <>
                <Field label="Main category" name="primaryCategory" as="select" defaultValue={data.me.primaryCategory} hint="Your dashboard shows open jobs in this category.">
                  {CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
                </Field>
                <Field label="Skills" name="skills" defaultValue={data.skills.join(', ')} hint="Separate them with commas." />
              </>
            )}
            <FormError>{error}</FormError>
            <button type="submit" className="btn btn-red btn-big" disabled={busy}>{busy ? 'Saving' : 'Save'}</button>
          </form>
        )}
      </div>
    </Page>
  )
}
