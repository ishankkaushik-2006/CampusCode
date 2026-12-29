import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react'
import { useLocation } from 'react-router-dom'
import {
  AuthPortal,
  getActivePortal,
  getPortalStorageKeys,
  getStoredUser,
  setStoredUser,
  getAuthToken,
  clearAuth,
  api,
  getUserInitials,
  getUserDisplayName,
} from '../services/api'

export interface UserProfile {
  id?: string
  name?: string
  username?: string
  email?: string
  role?: string
  college?: string
  department?: string
  phone?: string
  bio?: string
  progress?: any
  [key: string]: any
}

export interface AuthContextType {
  user: UserProfile | null
  portal: AuthPortal
  loading: boolean
  isAuthenticated: boolean
  displayName: string
  initials: string
  email: string
  refreshUser: () => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthContextType | null>(null)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const location = useLocation()
  const portal = getActivePortal(location.pathname)

  // Synchronous initial value scoped to the active portal ensures zero flicker and zero cross-portal bleed
  const [user, setUser] = useState<UserProfile | null>(() => getStoredUser(portal))
  const [loading, setLoading] = useState<boolean>(false)

  const refreshUser = useCallback(async () => {
    const token = getAuthToken(portal)
    if (!token) {
      setUser(null)
      return
    }
    try {
      setLoading(true)
      const res = await api.getMe(portal)
      if (res.success && res.data?.user) {
        setUser(res.data.user)
        setStoredUser(res.data.user, portal)
      } else if (res.error === 'HTTP_401' || (res.message && res.message.toLowerCase().includes('token'))) {
        clearAuth(portal)
        setUser(null)
      }
    } catch {
      // Retain existing portal user if backend call fails temporarily
    } finally {
      setLoading(false)
    }
  }, [portal])

  const logout = useCallback(() => {
    clearAuth(portal)
    setUser(null)
  }, [portal])

  // Sync with active portal changes and portal-scoped storage events only
  useEffect(() => {
    setUser(getStoredUser(portal))

    const keys = getPortalStorageKeys(portal)

    const handleAuthChange = (event: Event) => {
      const customEvent = event as CustomEvent<{ portal?: AuthPortal }>
      if (customEvent.detail?.portal && customEvent.detail.portal !== portal) {
        return
      }
      setUser(getStoredUser(portal))
    }

    const handleStorageChange = (event: StorageEvent) => {
      if (event.key !== keys.user && event.key !== keys.token) {
        return
      }
      setUser(getStoredUser(portal))
    }

    window.addEventListener('campuscode-auth-change', handleAuthChange)
    window.addEventListener('storage', handleStorageChange)

    // Verify and refresh with backend if a token exists for this portal
    if (getAuthToken(portal)) {
      refreshUser()
    }

    return () => {
      window.removeEventListener('campuscode-auth-change', handleAuthChange)
      window.removeEventListener('storage', handleStorageChange)
    }
  }, [portal, refreshUser])

  const displayName = useMemo(() => getUserDisplayName(user), [user])
  const initials = useMemo(() => getUserInitials(user?.name, user?.username), [user])
  const email = useMemo(() => user?.email || '', [user])
  const isAuthenticated = useMemo(() => Boolean(user && getAuthToken(portal)), [user, portal])

  const contextValue = useMemo<AuthContextType>(() => ({
    user,
    portal,
    loading,
    isAuthenticated,
    displayName,
    initials,
    email,
    refreshUser,
    logout,
  }), [user, portal, loading, isAuthenticated, displayName, initials, email, refreshUser, logout])

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext)
  if (!context) {
    // Graceful fallback for components rendered without AuthProvider
    const portal = getActivePortal()
    const stored = getStoredUser(portal)
    return {
      user: stored,
      portal,
      loading: false,
      isAuthenticated: Boolean(stored && getAuthToken(portal)),
      displayName: getUserDisplayName(stored),
      initials: getUserInitials(stored?.name, stored?.username),
      email: stored?.email || '',
      refreshUser: async () => {},
      logout: () => clearAuth(portal),
    }
  }
  return context
}
