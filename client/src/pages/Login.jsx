import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { api } from '../api'
import DemoButtons from '../components/DemoButtons'
import Field from '../components/Field'
import Page, { BandTitle } from '../components/Page'
import { FormError } from '../components/Status'
import { errorText } from '../lib/errors'
import { useSlow } from '../lib/useLoad'
import { useAuthStore } from '../store'
import '../styles/auth.css'

export default function LoginPage() {
  const { state } = useLocation()
  const login = useAuthStore((s) => s.login)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const slow = useSlow(busy)

  // The free server sleeps when idle, so wake it before the visitor signs in
  useEffect(() => { api.warmUp().catch(() => {}) }, [])

  // The route sends signed-in visitors on to the right page
  const submit = async (event) => {
    event.preventDefault()
    const { email, password } = Object.fromEntries(new FormData(event.currentTarget))
    setBusy(true)
    setError('')
    try {
      await login(email, password)
    } catch (err) {
      setError(err.response?.data?.error === 'Invalid credentials' ? 'The email or password is not right.' : errorText(err))
      setBusy(false)
    }
  }

  return (
    <Page title="Sign in" band={<BandTitle title="Sign in"><DemoButtons then={state?.from} /></BandTitle>}>
      <form className="section auth" onSubmit={submit}>
        <h2>With your own account</h2>
        <Field label="Email" name="email" type="email" autoComplete="email" required />
        <Field label="Password" name="password" type="password" autoComplete="current-password" required />
        <FormError>{error}</FormError>
        <button type="submit" className="btn btn-red btn-big" disabled={busy}>{busy ? 'Signing in' : 'Sign in'}</button>
        {slow && <p role="status">Waking the server. This can take a minute.</p>}
        <p>No account yet? <Link to="/register" state={state}>Register</Link></p>
      </form>
    </Page>
  )
}
