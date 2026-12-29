import { ReactNode, useEffect, useState } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { getAuthToken, getStoredUser, setStoredUser, clearAuth, api } from '../../services/api'

interface TeacherProtectedRouteProps {
  children: ReactNode
}

export function TeacherProtectedRoute({ children }: TeacherProtectedRouteProps) {
  const location = useLocation()
  const token = getAuthToken('TEACHER')
  const storedUser = getStoredUser('TEACHER')

  const [sessionExpired, setSessionExpired] = useState(false)
  const [accessDenied, setAccessDenied] = useState(false)

  // 1. If not authenticated at all, redirect to teacher login
  if (!token || !storedUser) {
    return <Navigate to="/teacher/login" state={{ from: location }} replace />
  }

  // 2. If authenticated user does not have TEACHER or ADMIN role, redirect with access denied
  if (storedUser.role !== 'TEACHER' && storedUser.role !== 'ADMIN') {
    clearAuth('TEACHER')
    return <Navigate to="/teacher/login?denied=true" replace />
  }

  // 3. Verify session with backend on mount / page refresh
  useEffect(() => {
    let isMounted = true

    async function verifySession() {
      try {
        const res = await api.getTeacherProfile()
        if (!isMounted) return

        if (res.success && res.data?.profile) {
          // Token is valid; refresh stored user profile details
          const current = getStoredUser('TEACHER') || {}
          setStoredUser({
            ...current,
            id: res.data.profile.id || current.id,
            name: res.data.profile.name || current.name,
            role: res.data.profile.role || current.role,
            college: res.data.profile.college || current.college,
            department: res.data.profile.department || current.department,
            phone: res.data.profile.phone || current.phone,
            employeeId: res.data.profile.employeeId || current.employeeId,
          }, 'TEACHER')
        } else if (res.error === 'HTTP_401' || (res.message && res.message.toLowerCase().includes('token'))) {
          // Token has expired or is invalid
          clearAuth('TEACHER')
          setSessionExpired(true)
        } else if (res.error === 'HTTP_403') {
          // Insufficient permissions
          clearAuth('TEACHER')
          setAccessDenied(true)
        }
      } catch {
        // In case of network glitch, keep existing valid stored session
      }
    }

    verifySession()

    return () => {
      isMounted = false
    }
  }, [])

  if (sessionExpired) {
    return <Navigate to="/teacher/login?expired=true" replace />
  }

  if (accessDenied) {
    return <Navigate to="/teacher/login?denied=true" replace />
  }

  return <>{children}</>
}
