import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AuthLayout } from '../components/AuthLayout'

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
    <AuthLayout title="Reset Password" subtitle="Enter your new password to secure your account">
      {success ? (
        <div style={{ textAlign: 'center', padding: '16px 0' }}>
          <div style={{
            width: '56px', height: '56px', borderRadius: '50%',
            background: 'rgba(74,222,128,0.1)', border: '1px solid rgba(74,222,128,0.3)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 16px', color: '#4ade80',
          }}>
            <svg width="24" height="24" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"/>
            </svg>
          </div>
          <h3 style={{ fontFamily: 'var(--font-display)', color: '#f8fafc', fontSize: '1.2rem', marginBottom: '8px' }}>
            Password Reset Complete!
          </h3>
          <p style={{ fontFamily: 'var(--font-body)', color: 'var(--color-muted)', fontSize: '0.88rem' }}>
            Redirecting you to login...
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {error && (
            <div style={{
              padding: '10px 14px', borderRadius: '8px',
              background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)',
              color: '#ef4444', fontFamily: 'var(--font-body)', fontSize: '0.82rem',
            }}>
              {error}
            </div>
          )}

          <div>
            <label style={{
              display: 'block', fontFamily: 'var(--font-display)', fontSize: '0.85rem',
              fontWeight: 600, color: 'var(--color-text)', marginBottom: '8px',
            }}>
              New Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              style={{
                width: '100%',
                padding: '12px 16px',
                borderRadius: '8px',
                background: 'rgba(255,255,255,0.03)',
                border: '1px solid var(--color-border)',
                color: '#f8fafc',
                fontFamily: 'var(--font-body)',
                fontSize: '0.9rem',
                outline: 'none',
              }}
            />
          </div>

          <div>
            <label style={{
              display: 'block', fontFamily: 'var(--font-display)', fontSize: '0.85rem',
              fontWeight: 600, color: 'var(--color-text)', marginBottom: '8px',
            }}>
              Confirm New Password
            </label>
            <input
              type="password"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="••••••••"
              style={{
                width: '100%',
                padding: '12px 16px',
                borderRadius: '8px',
                background: 'rgba(255,255,255,0.03)',
                border: '1px solid var(--color-border)',
                color: '#f8fafc',
                fontFamily: 'var(--font-body)',
                fontSize: '0.9rem',
                outline: 'none',
              }}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            style={{
              width: '100%',
              padding: '14px',
              borderRadius: '8px',
              background: 'var(--color-accent)',
              color: '#080c14',
              fontFamily: 'var(--font-display)',
              fontWeight: 700,
              fontSize: '0.95rem',
              border: 'none',
              cursor: 'pointer',
              boxShadow: '0 4px 20px rgba(34,211,238,0.3)',
              opacity: loading ? 0.7 : 1,
            }}
          >
            {loading ? 'Updating Password...' : 'Reset Password →'}
          </button>

          <div style={{ textAlign: 'center', marginTop: '12px' }}>
            <Link
              to="/login"
              style={{
                fontFamily: 'var(--font-body)', fontSize: '0.85rem',
                fontWeight: 500, color: 'var(--color-muted)', textDecoration: 'none',
              }}
            >
              Cancel and Return to Login
            </Link>
          </div>
        </form>
      )}
    </AuthLayout>
  )
}
