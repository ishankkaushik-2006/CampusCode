import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AlertCircle, ArrowRight, Check } from 'lucide-react'
import { AuthLayout } from '../components/AuthLayout'
import {
  ccErrorAlertStyle,
  ccInputStyle,
  ccLabelStyle,
  ccPrimaryBtnStyle,
} from '../components/ui/PlatformUI'

export function ResetPasswordPage() {
  const navigate = useNavigate()
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (password !== confirmPassword) {
      setError('Passwords do not match')
      return
    }
    setError('')
    setLoading(true)
    setTimeout(() => {
      setLoading(false)
      setSuccess(true)
      setTimeout(() => {
        navigate('/login')
      }, 1200)
    }, 400)
  }

  return (
    <AuthLayout
      eyebrow="Security"
      title="Reset Password"
      subtitle="Enter your new password to secure your account."
    >
      {success ? (
        <div className="py-4 text-center">
          <div
            className="mx-auto mb-4 flex size-14 items-center justify-center rounded-sm border"
            style={{
              background: 'color-mix(in oklab, var(--cc-pass) 16%, transparent)',
              borderColor: 'color-mix(in oklab, var(--cc-pass-ink) 35%, transparent)',
              color: 'var(--cc-pass-ink)',
            }}
          >
            <Check className="size-6" />
          </div>
          <h3 className="font-cc-display text-lg font-semibold text-[var(--cc-foreground)]">
            Password Reset Complete
          </h3>
          <p className="mt-1.5 text-sm text-[var(--cc-muted-foreground)]">
            Redirecting you to login…
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {error && (
            <div style={ccErrorAlertStyle} className="flex items-start gap-2">
              <AlertCircle className="mt-0.5 size-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label htmlFor="reset-password" style={ccLabelStyle}>New Password</label>
            <input
              id="reset-password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              style={ccInputStyle}
            />
          </div>

          <div>
            <label htmlFor="reset-confirm" style={ccLabelStyle}>Confirm New Password</label>
            <input
              id="reset-confirm"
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
            style={{ ...ccPrimaryBtnStyle, width: '100%', padding: '12px 18px', marginTop: '6px', opacity: loading ? 0.65 : 1 }}
          >
            <span>{loading ? 'Updating Password…' : 'Reset Password'}</span>
            {!loading && <ArrowRight className="size-4" />}
          </button>

          <p className="mt-2 text-center text-sm">
            <Link to="/login" className="font-medium text-[var(--cc-muted-foreground)] hover:text-[var(--cc-foreground)]">
              Cancel and return to login
            </Link>
          </p>
        </form>
      )}
    </AuthLayout>
  )
}
