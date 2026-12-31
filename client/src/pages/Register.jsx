import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import DemoButtons from '../components/DemoButtons'
import Field from '../components/Field'
import Page, { BandTitle } from '../components/Page'
import { FormError } from '../components/Status'
import { errorText } from '../lib/errors'
import { useAuthStore } from '../store'
import '../styles/auth.css'

export default function RegisterPage() {
  const { state } = useLocation()
  const register = useAuthStore((s) => s.register)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const submit = async (event) => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const roles = form.getAll('roles')
    if (!roles.length) {
      setError('Choose client, provider or both.')
      return
    }
    setBusy(true)
    setError('')
    try {
      await register({ name: form.get('name').trim(), email: form.get('email'), password: form.get('password'), roles })
    } catch (err) {
      setError(errorText(err, 'Your account was not created. Please try again.'))
      setBusy(false)
    }
  }

  return (
    <Page title="Register" band={<BandTitle title="Register"><DemoButtons then={state?.from} /></BandTitle>}>
      <form className="section auth" onSubmit={submit}>
        <h2>Make your own account</h2>
        <Field label="Name" name="name" autoComplete="name" required maxLength="140" />
        <Field label="Email" name="email" type="email" autoComplete="email" required />
        <Field label="Password" name="password" type="password" autoComplete="new-password" required minLength="6" hint="At least 6 characters. This is a demo, so do not reuse a real password." />
        <fieldset className="checks">
          <legend>I want to</legend>
          <label className="check"><input type="checkbox" name="roles" value="buyer" defaultChecked />Post jobs, as a client</label>
          <label className="check"><input type="checkbox" name="roles" value="seller" />Bid on jobs, as a provider</label>
        </fieldset>
        <FormError>{error}</FormError>
        <button type="submit" className="btn btn-red btn-big" disabled={busy}>{busy ? 'Registering' : 'Register'}</button>
        <p>Already registered? <Link to="/login" state={state}>Sign in</Link></p>
      </form>
    </Page>
  )
}
