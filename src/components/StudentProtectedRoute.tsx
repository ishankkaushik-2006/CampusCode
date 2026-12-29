import { ReactNode, useEffect, useState } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { getAuthToken, getStoredUser, setStoredUser, clearAuth, api } from '../services/api'

interface StudentProtectedRouteProps {
  children: ReactNode
}

export function StudentProtectedRoute({ children }: StudentProtectedRouteProps) {
  const location = useLocation()
  const token = getAuthToken('STUDENT')
  const storedUser = getStoredUser('STUDENT')

  const [sessionExpired, setSessionExpired] = useState(false)
  const [accessDenied, setAccessDenied] = useState(false)

  // 1. If not authenticated at all, redirect to student login
  if (!token || !storedUser) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  // 2. If authenticated user does not have STUDENT or ADMIN role, redirect with access denied
  if (storedUser.role !== 'STUDENT' && storedUser.role !== 'ADMIN') {
    clearAuth('STUDENT')
    return <Navigate to="/login?denied=true" replace />
  }

  // 3. Verify session with backend on mount / page refresh
  useEffect(() => {
    let isMounted = true

    async function verifySession() {
      try {
        const res = await api.getMe('STUDENT')
        if (!isMounted) return

        if (res.success && res.data?.user) {
          const u = res.data.user
          if (u.role !== 'STUDENT' && u.role !== 'ADMIN') {
            clearAuth('STUDENT')
            setAccessDenied(true)
            return
          }
          setStoredUser(u, 'STUDENT')
        } else if (res.error === 'HTTP_401' || (res.message && res.message.toLowerCase().includes('token'))) {
          // Token has expired or is invalid
          clearAuth('STUDENT')
          setSessionExpired(true)
        } else if (res.error === 'HTTP_403') {
          // Insufficient permissions
          clearAuth('STUDENT')
          setAccessDenied(true)
        }
      } catch {
        // Keep valid stored session on temporary network hiccup
      }
    }

    verifySession()

    return () => {
      isMounted = false
    }
  }, [])

  if (sessionExpired) {
    return <Navigate to="/login?expired=true" replace />
  }

  if (accessDenied) {
    return <Navigate to="/login?denied=true" replace />
  }

  return <>{children}</>
}
