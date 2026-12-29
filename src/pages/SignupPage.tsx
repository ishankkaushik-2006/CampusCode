import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AlertCircle, ArrowRight } from 'lucide-react'
import { AuthLayout } from '../components/AuthLayout'
import {
  ccErrorAlertStyle,
  ccInputStyle,
  ccLabelStyle,
  ccSignalBtnStyle,
} from '../components/ui/PlatformUI'
import { api } from '../services/api'

export function SignupPage() {
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (password !== confirmPassword) {
      setError('Passwords do not match')
      return
    }
    setError('')
    setLoading(true)

    try {
      const username = email.split('@')[0] || name.toLowerCase().replace(/[^a-z0-9]/g, '')
      const res = await api.register(name, email, username, password, 'STUDENT')

      if (!res.success) {
        setError(res.message || 'Registration failed')
        return
      }

      navigate('/dashboard')
    } catch {
      setError('Network error. Please check if backend server is running.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout
      eyebrow="Student Registration"
      title="Create Account"
      subtitle="Start practicing DSA problems and tracking your progress on CampusCode."
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        {error && (
          <div style={ccErrorAlertStyle} className="flex items-start gap-2">
            <AlertCircle className="mt-0.5 size-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div>
          <label htmlFor="signup-name" style={ccLabelStyle}>Full Name</label>
          <input
            id="signup-name"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your full name"
            style={ccInputStyle}
          />
        </div>

        <div>
          <label htmlFor="signup-email" style={ccLabelStyle}>College Email</label>
          <input
            id="signup-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@college.edu"
            style={ccInputStyle}
          />
        </div>

        <div>
          <label htmlFor="signup-password" style={ccLabelStyle}>Password</label>
          <input
            id="signup-password"
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            style={ccInputStyle}
          />
        </div>

        <div>
          <label htmlFor="signup-confirm" style={ccLabelStyle}>Confirm Password</label>
          <input
            id="signup-confirm"
            type="password"
            required
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="••••••••"
            style={ccInputStyle}
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          style={{ ...ccSignalBtnStyle, width: '100%', padding: '12px 18px', marginTop: '6px', opacity: loading ? 0.65 : 1 }}
        >
          <span>{loading ? 'Creating Account…' : 'Create Student Account'}</span>
          {!loading && <ArrowRight className="size-4" />}
        </button>

        <p className="mt-2 text-center text-sm text-[var(--cc-muted-foreground)]">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-[var(--cc-signal-ink)] hover:underline">
            Log In
          </Link>
        </p>
      </form>
    </AuthLayout>
  )
}
