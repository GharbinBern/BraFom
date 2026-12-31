import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { useAuthStore, useNotificationsStore, useRole } from '../store'

export default function Header() {
  const { isAuthenticated, user } = useAuthStore()
  const role = useRole()
  const { notifications, readIds } = useNotificationsStore()
  const [open, setOpen] = useState(false)
  const location = useLocation()
  const hasNew = notifications.some((n) => !readIds.includes(n.id))

  useEffect(() => { setOpen(false) }, [location])

  return (
    <header className={`header ${open ? 'is-open' : ''}`}>
      <Link to="/" className="wordmark">BraFom</Link>
      <button type="button" className="btn btn-on-teal header-toggle" aria-expanded={open} onClick={() => setOpen(!open)}>
        {open ? 'Close' : 'Menu'}
      </button>
      <nav className="header-nav" aria-label="Main">
        <NavLink to="/browse">Open jobs</NavLink>
        <Link to="/about#how-it-works">How it works</Link>
        <Link to="/about">About this project</Link>
        <span className="header-account">
          {isAuthenticated ? (
            <>
              <NavLink to="/dashboard">Dashboard</NavLink>
              <NavLink to="/notifications">
                Notifications
                {hasNew && <span className="new-dot"><span className="visually-hidden">, new</span></span>}
              </NavLink>
              <NavLink to="/profile">{user?.name || 'Account'}</NavLink>
            </>
          ) : (
            <NavLink to="/login">Sign in</NavLink>
          )}
          {(!isAuthenticated || role === 'buyer') && (
            <Link to="/post-job" className="btn btn-red">Post a job</Link>
          )}
        </span>
      </nav>
    </header>
  )
}
