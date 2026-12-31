import { create } from 'zustand'
import { api } from './api'
import { buildNotifications } from './lib/notifications'

export const useAuthStore = create((set) => {
  const signedIn = ({ token, user }) => {
    localStorage.setItem('token', token)
    localStorage.setItem('user', JSON.stringify(user))
    set({ user, isAuthenticated: true })
  }

  return {
    user: JSON.parse(localStorage.getItem('user') || 'null'),
    isAuthenticated: !!localStorage.getItem('token'),

    login: async (email, password) => signedIn((await api.login({ email, password })).data),

    register: async (account) => signedIn((await api.register(account)).data),

    logout: () => {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      useNotificationsStore.setState({ notifications: [], readIds: [], loaded: false })
      set({ user: null, isAuthenticated: false })
    },

    setUser: (user) => {
      localStorage.setItem('user', JSON.stringify(user))
      set({ user })
    },
  }
})

// Accounts can be a client and a provider at once. This is the side they see.
export const usePreferencesStore = create((set) => ({
  activeRole: localStorage.getItem('pref_active_role') || 'buyer',

  setActiveRole: (activeRole) => {
    localStorage.setItem('pref_active_role', activeRole)
    set({ activeRole })
  },
}))

// The side of the site this user is on: 'buyer' (client) or 'seller' (provider)
export const useRole = () => {
  const roles = useAuthStore((state) => state.user)?.roles || []
  const activeRole = usePreferencesStore((state) => state.activeRole)
  if (roles.includes('buyer') && roles.includes('seller')) return activeRole
  return roles.includes('seller') ? 'seller' : 'buyer'
}

const readKey = (userId) => `notif_read_${userId}`

export const useNotificationsStore = create((set, get) => ({
  notifications: [],
  readIds: [],
  loaded: false,

  refresh: async (userId) => {
    const [bids, jobs] = await Promise.all([
      api.getMyBids(),
      api.getJobs({ owner: userId, status: 'all', limit: 100 }),
    ])
    set({
      notifications: buildNotifications({ bids: bids.data, jobs: jobs.data.jobs, userId }),
      readIds: JSON.parse(localStorage.getItem(readKey(userId)) || '[]'),
      loaded: true,
    })
  },

  markRead: (ids, userId) => {
    const readIds = [...new Set([...get().readIds, ...ids])]
    localStorage.setItem(readKey(userId), JSON.stringify(readIds))
    set({ readIds })
  },
}))
