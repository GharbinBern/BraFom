import { useEffect } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import AboutPage from './pages/About'
import BrowsePage from './pages/Browse'
import DashboardPage from './pages/Dashboard'
import HomePage from './pages/Home'
import JobPage from './pages/Job'
import LoginPage from './pages/Login'
import NotificationsPage from './pages/Notifications'
import PostJobPage from './pages/PostJob'
import ProviderProfilePage from './pages/ProviderProfile'
import RegisterPage from './pages/Register'
import SettingsPage from './pages/Settings'
import { useAuthStore, useNotificationsStore } from './store'

function SignedIn({ children }) {
  const { isAuthenticated } = useAuthStore()
  const location = useLocation()
  return isAuthenticated ? children : <Navigate to="/login" replace state={{ from: location.pathname }} />
}

// After signing in, go back to the page that asked for it
function SignedOut({ children }) {
  const { isAuthenticated } = useAuthStore()
  const location = useLocation()
  return isAuthenticated ? <Navigate to={location.state?.from || '/dashboard'} replace /> : children
}

// New pages start at the top, or at the section named in the link
function ScrollToPlace() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    const target = hash && document.getElementById(hash.slice(1))
    if (target) target.scrollIntoView()
    else window.scrollTo(0, 0)
  }, [pathname, hash])
  return null
}

export default function App() {
  const { isAuthenticated, user } = useAuthStore()
  const refresh = useNotificationsStore((state) => state.refresh)
  const userId = user?._id

  useEffect(() => {
    if (isAuthenticated && userId) refresh(userId).catch(() => {})
  }, [isAuthenticated, userId, refresh])

  return (
    <BrowserRouter>
      <ScrollToPlace />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/browse" element={<BrowsePage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/jobs/:id" element={<JobPage />} />
        <Route path="/providers/:userId" element={<ProviderProfilePage />} />
        <Route path="/login" element={<SignedOut><LoginPage /></SignedOut>} />
        <Route path="/register" element={<SignedOut><RegisterPage /></SignedOut>} />
        <Route path="/post-job" element={<SignedIn><PostJobPage /></SignedIn>} />
        <Route path="/dashboard" element={<SignedIn><DashboardPage /></SignedIn>} />
        <Route path="/notifications" element={<SignedIn><NotificationsPage /></SignedIn>} />
        <Route path="/profile" element={<SignedIn><SettingsPage /></SignedIn>} />
        <Route path="/settings" element={<Navigate to="/profile" replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <Toaster position="bottom-center" toastOptions={{ className: 'toast', icon: null, duration: 4000 }} />
    </BrowserRouter>
  )
}
