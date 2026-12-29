import { useState, useEffect, FormEvent } from 'react'
import { Link, useNavigate, useLocation, useSearchParams } from 'react-router-dom'
import { AlertCircle, ArrowRight } from 'lucide-react'
import { AuthLayout } from '../../components/AuthLayout'
import {
  ccErrorAlertStyle,
  ccInputStyle,
  ccLabelStyle,
  ccPrimaryBtnStyle,
} from '../../components/ui/PlatformUI'
import { api, getStoredUser, clearAuth } from '../../services/api'

export function TeacherLogin() {
  const navigate = useNavigate()
  const location = useLocation()
  const [searchParams] = useSearchParams()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (searchParams.get('expired') === 'true') {
      setError('Your session has expired or is invalid. Please log in again.')
    } else if (searchParams.get('denied') === 'true') {
      setError('Access denied. Teacher or Admin privileges are required.')
    }
  }, [searchParams])

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!email || !password) {
      setError('Please enter your credentials.')
      return
    }
    setError('')
    setLoading(true)

    try {
      const res = await api.login(email.trim(), password, 'TEACHER')
      if (!res.success) {
        setError(res.message || 'Teacher login failed.')
        return
      }

      const user = getStoredUser('TEACHER')
      if (user && user.role !== 'TEACHER' && user.role !== 'ADMIN') {
        clearAuth('TEACHER')
        setError('Access denied: This portal is for teachers only. Students must log in via the Student Portal.')
        return
      }

      const redirectPath = (location.state as any)?.from?.pathname || '/teacher/dashboard'
      navigate(redirectPath)
    } catch {
      setError('Network error. Please check if the server is running.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout
      eyebrow="Teacher Portal"
      title="Teacher Portal Login"
      subtitle="Access your college problem sets, student analytics, and contest management."
    >
      {/* Quick switcher to Student Portal */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2 rounded-sm border border-[var(--cc-border)] bg-[var(--cc-surface)] px-3.5 py-2.5 text-xs">
        <span className="text-[var(--cc-muted-foreground)]">Are you a student?</span>
        <div className="flex items-center gap-2.5">
          <Link to="/login-portal" className="text-[var(--cc-muted-foreground)] hover:text-[var(--cc-foreground)]">
            Portal Choice
          </Link>
          <span className="opacity-30">|</span>
          <Link to="/login" className="font-semibold text-[var(--cc-signal-ink)] hover:underline">
            Student Login →
          </Link>
        </div>
      </div>

      {error && (
        <div style={{ ...ccErrorAlertStyle, marginBottom: '16px' }}>
          <div className="flex items-start gap-2">
            <AlertCircle className="mt-0.5 size-4 shrink-0" />
            <span>{error}</span>
          </div>
          {(error.toLowerCase().includes('create an account') || error.toLowerCase().includes('register')) && (
            <div className="mt-2 pl-6">
              <Link to="/teacher/signup" className="font-semibold underline underline-offset-4">
                Click here to create a teacher account →
              </Link>
            </div>
          )}
          {error.toLowerCase().includes('student portal') && (
            <div className="mt-2 pl-6">
              <Link to="/login" className="font-semibold underline underline-offset-4">
                Go to Student Portal →
              </Link>
            </div>
          )}
        </div>
      )}

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div>
          <label htmlFor="teacher-email" style={ccLabelStyle}>Teacher Email or Username</label>
          <input
            id="teacher-email"
            type="text"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="teacher@college.edu or username"
            style={ccInputStyle}
          />
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label htmlFor="teacher-password" style={{ ...ccLabelStyle, marginBottom: 0 }}>
              Password
            </label>
            <Link to="/forgot-password" className="text-xs font-medium text-[var(--cc-signal-ink)] hover:underline">
              Forgot password?
            </Link>
          </div>
          <input
            id="teacher-password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            style={ccInputStyle}
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          style={{ ...ccPrimaryBtnStyle, width: '100%', padding: '12px 18px', marginTop: '6px', opacity: loading ? 0.65 : 1 }}
        >
          <span>{loading ? 'Logging in…' : 'Login as Teacher'}</span>
          {!loading && <ArrowRight className="size-4" />}
        </button>

        <p className="mt-2 text-center text-sm text-[var(--cc-muted-foreground)]">
          Don't have a teacher account?{' '}
          <Link to="/teacher/signup" className="font-semibold text-[var(--cc-signal-ink)] hover:underline">
            Create Teacher Account
          </Link>
        </p>
      </form>
    </AuthLayout>
  )
}
