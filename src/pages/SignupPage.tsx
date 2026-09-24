import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AuthLayout } from '../components/AuthLayout'

export function SignupPage() {
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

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
      navigate('/dashboard')
    }, 400)
  }

  return (
    <AuthLayout title="Create Account" subtitle="Join 42,000+ students practicing coding on CampusCode">
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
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
            fontWeight: 600, color: 'var(--color-text)', marginBottom: '6px',
          }}>
            Full Name
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Alex Rivers"
            style={{
              width: '100%',
              padding: '11px 14px',
              borderRadius: '8px',
              background: 'rgba(255,255,255,0.03)',
              border: '1px solid var(--color-border)',
              color: '#f8fafc',
              fontFamily: 'var(--font-body)',
              fontSize: '0.88rem',
              outline: 'none',
            }}
          />
        </div>

        <div>
          <label style={{
            display: 'block', fontFamily: 'var(--font-display)', fontSize: '0.85rem',
            fontWeight: 600, color: 'var(--color-text)', marginBottom: '6px',
          }}>
            College Email
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="alex@college.edu"
            style={{
              width: '100%',
              padding: '11px 14px',
              borderRadius: '8px',
              background: 'rgba(255,255,255,0.03)',
              border: '1px solid var(--color-border)',
              color: '#f8fafc',
              fontFamily: 'var(--font-body)',
              fontSize: '0.88rem',
              outline: 'none',
            }}
          />
        </div>

        <div>
          <label style={{
            display: 'block', fontFamily: 'var(--font-display)', fontSize: '0.85rem',
            fontWeight: 600, color: 'var(--color-text)', marginBottom: '6px',
          }}>
            Password
          </label>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            style={{
              width: '100%',
              padding: '11px 14px',
              borderRadius: '8px',
              background: 'rgba(255,255,255,0.03)',
              border: '1px solid var(--color-border)',
              color: '#f8fafc',
              fontFamily: 'var(--font-body)',
              fontSize: '0.88rem',
              outline: 'none',
            }}
          />
        </div>

        <div>
          <label style={{
            display: 'block', fontFamily: 'var(--font-display)', fontSize: '0.85rem',
            fontWeight: 600, color: 'var(--color-text)', marginBottom: '6px',
          }}>
            Confirm Password
          </label>
          <input
            type="password"
            required
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="••••••••"
            style={{
              width: '100%',
              padding: '11px 14px',
              borderRadius: '8px',
              background: 'rgba(255,255,255,0.03)',
              border: '1px solid var(--color-border)',
              color: '#f8fafc',
              fontFamily: 'var(--font-body)',
              fontSize: '0.88rem',
              outline: 'none',
            }}
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          style={{
            marginTop: '8px',
            width: '100%',
            padding: '13px',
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
          {loading ? 'Creating Account...' : 'Get Started Free →'}
        </button>

        <div style={{ textAlign: 'center', marginTop: '10px' }}>
          <span style={{ fontFamily: 'var(--font-body)', fontSize: '0.85rem', color: 'var(--color-muted)' }}>
            Already have an account?{' '}
          </span>
          <Link
            to="/login"
            style={{
              fontFamily: 'var(--font-body)', fontSize: '0.85rem',
              fontWeight: 600, color: 'var(--color-accent)', textDecoration: 'none',
            }}
          >
            Log In
          </Link>
        </div>
      </form>
    </AuthLayout>
  )
}
