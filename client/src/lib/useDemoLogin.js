import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore, usePreferencesStore } from '../store'
import { errorText } from './errors'
import { useSlow } from './useLoad'

const DEMO = {
  buyer: 'demo.buyer@brafom.gh',
  seller: 'demo.seller@brafom.gh',
}

// Signs in with a demo account. `then` is where to go next.
export function useDemoLogin(then = '/dashboard') {
  const navigate = useNavigate()
  const login = useAuthStore((state) => state.login)
  const setActiveRole = usePreferencesStore((state) => state.setActiveRole)
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')
  const slow = useSlow(!!busy)

  const signIn = async (role) => {
    setBusy(role)
    setError('')
    try {
      await login(DEMO[role], 'Demo1234')
      setActiveRole(role)
      navigate(then)
    } catch (err) {
      setError(errorText(err, 'The demo sign-in did not work. Please try again.'))
    } finally {
      setBusy('')
    }
  }

  return { signIn, busy, error, slow }
}
