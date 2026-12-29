import React, { useState, useEffect } from 'react'
import { Link, useNavigate, useLocation, useSearchParams } from 'react-router-dom'
import { AlertCircle, ArrowRight } from 'lucide-react'
import { AuthLayout } from '../components/AuthLayout'
import {
  ccErrorAlertStyle,
  ccInputStyle,
  ccLabelStyle,
  ccSignalBtnStyle,
} from '../components/ui/PlatformUI'
import { api, getStoredUser, clearAuth } from '../services/api'

export function LoginPage() {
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
      setError('Access denied. Student privileges are required. Teachers must use the Teacher Portal.')
    }
  }, [searchParams])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email || !password) {
      setError('Please enter your credentials.')
      return
    }
    setError('')
    setLoading(true)

    try {
      const res = await api.login(email.trim(), password, 'STUDENT')

      if (!res.success) {
        setError(res.message || 'Invalid credentials')
        return
      }

      const user = getStoredUser('STUDENT')
      if (user && user.role !== 'STUDENT' && user.role !== 'ADMIN') {
        clearAuth('STUDENT')
        setError('Access denied: This portal is for students only. Teachers must log in via the Teacher Portal.')
        return
      }

      const redirectPath = (location.state as any)?.from?.pathname || '/dashboard'
      navigate(redirectPath)
    } catch {
      setError('Network error. Please check if the server is running.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout
      eyebrow="Student Portal"
      title="Welcome Back"
      subtitle="Log in to access your problems, contests, and progress."
    >
      {/* Quick switcher */}
      <div
        className="mb-5 flex flex-wrap items-center justify-between gap-2 rounded-sm border border-[var(--cc-border)] bg-[var(--cc-surface)] px-3.5 py-2.5 text-xs"
      >
        <span className="text-[var(--cc-muted-foreground)]">Are you faculty?</span>
        <div className="flex items-center gap-2.5">
          <Link to="/login-portal" className="text-[var(--cc-muted-foreground)] hover:text-[var(--cc-foreground)]">
            Portal Choice
          </Link>
          <span className="opacity-30">|</span>
          <Link to="/teacher/login" className="font-semibold text-[var(--cc-foreground)] hover:text-[var(--cc-signal-ink)]">
            Teacher Login →
          </Link>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        {error && (
          <div style={ccErrorAlertStyle}>
            <div className="flex items-start gap-2">
              <AlertCircle className="mt-0.5 size-4 shrink-0" />
              <span>{error}</span>
            </div>
            {(error.toLowerCase().includes('create an account') || error.toLowerCase().includes('register')) && (
              <div className="mt-2 pl-6">
                <Link to="/signup" className="font-semibold underline underline-offset-4">
                  Click here to create a student account →
                </Link>
              </div>
            )}
            {error.toLowerCase().includes('teacher portal') && (
              <div className="mt-2 pl-6">
                <Link to="/teacher/login" className="font-semibold underline underline-offset-4">
                  Go to Teacher Portal →
                </Link>
              </div>
            )}
          </div>
        )}

        <div>
          <label htmlFor="student-email" style={ccLabelStyle}>
            Email or Username
          </label>
          <input
            id="student-email"
            type="text"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="student@college.edu"
            style={ccInputStyle}
          />
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label htmlFor="student-password" style={{ ...ccLabelStyle, marginBottom: 0 }}>
              Password
            </label>
            <Link
              to="/forgot-password"
              className="text-xs font-medium text-[var(--cc-signal-ink)] hover:underline"
            >
              Forgot Password?
            </Link>
          </div>
          <input
            id="student-password"
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            style={ccInputStyle}
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          style={{ ...ccSignalBtnStyle, width: '100%', padding: '12px 18px', marginTop: '6px', opacity: loading ? 0.65 : 1 }}
        >
          <span>{loading ? 'Logging in…' : 'Sign In'}</span>
          {!loading && <ArrowRight className="size-4" />}
        </button>

        <p className="mt-2 text-center text-sm text-[var(--cc-muted-foreground)]">
          Don't have an account?{' '}
          <Link to="/signup" className="font-semibold text-[var(--cc-signal-ink)] hover:underline">
            Create Account
          </Link>
        </p>
      </form>
    </AuthLayout>
  )
}
