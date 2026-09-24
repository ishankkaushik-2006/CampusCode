import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AuthLayout } from '../components/AuthLayout'

export function ForgotPasswordPage() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setTimeout(() => {
      setLoading(false)
      navigate('/verify-email', { state: { email } })
    }, 400)
  }

  return (
    <AuthLayout title="Forgot Password?" subtitle="Enter your registered email to receive a password reset link">
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <div>
          <label style={{
            display: 'block', fontFamily: 'var(--font-display)', fontSize: '0.85rem',
            fontWeight: 600, color: 'var(--color-text)', marginBottom: '8px',
          }}>
            Email Address
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="student@college.edu"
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
          {loading ? 'Sending Request...' : 'Send Reset Link →'}
        </button>

        <div style={{ textAlign: 'center', marginTop: '12px' }}>
          <Link
            to="/login"
            style={{
              fontFamily: 'var(--font-body)', fontSize: '0.85rem',
              fontWeight: 500, color: 'var(--color-muted)', textDecoration: 'none',
              display: 'inline-flex', alignItems: 'center', gap: '6px',
            }}
          >
            ← Back to Login
          </Link>
        </div>
      </form>
    </AuthLayout>
  )
}
