import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AuthLayout } from '../components/AuthLayout'

export function LoginPage() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setTimeout(() => {
      setLoading(false)
      navigate('/dashboard')
    }, 400)
  }

  return (
    <AuthLayout title="Welcome Back" subtitle="Log in to access your problems, contests, and progress">
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <div>
          <label style={{
            display: 'block', fontFamily: 'var(--font-display)', fontSize: '0.85rem',
            fontWeight: 600, color: 'var(--color-text)', marginBottom: '8px',
          }}>
            Email or Username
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
              transition: 'border-color 0.2s, box-shadow 0.2s',
            }}
            onFocus={(e) => {
              e.target.style.borderColor = 'var(--color-accent)'
              e.target.style.boxShadow = '0 0 0 3px rgba(34,211,238,0.12)'
            }}
            onBlur={(e) => {
              e.target.style.borderColor = 'var(--color-border)'
              e.target.style.boxShadow = 'none'
            }}
          />
        </div>

        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <label style={{
              fontFamily: 'var(--font-display)', fontSize: '0.85rem',
              fontWeight: 600, color: 'var(--color-text)',
            }}>
              Password
            </label>
            <Link
              to="/forgot-password"
              style={{
                fontFamily: 'var(--font-body)', fontSize: '0.8rem',
                color: 'var(--color-accent)', textDecoration: 'none',
              }}
            >
              Forgot Password?
            </Link>
          </div>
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
              transition: 'border-color 0.2s, box-shadow 0.2s',
            }}
            onFocus={(e) => {
              e.target.style.borderColor = 'var(--color-accent)'
              e.target.style.boxShadow = '0 0 0 3px rgba(34,211,238,0.12)'
            }}
            onBlur={(e) => {
              e.target.style.borderColor = 'var(--color-border)'
              e.target.style.boxShadow = 'none'
            }}
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          style={{
            marginTop: '8px',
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
            transition: 'opacity 0.15s, transform 0.15s',
            opacity: loading ? 0.7 : 1,
          }}
        >
          {loading ? 'Logging in...' : 'Sign In →'}
        </button>

        <div style={{ textAlign: 'center', marginTop: '12px' }}>
          <span style={{ fontFamily: 'var(--font-body)', fontSize: '0.85rem', color: 'var(--color-muted)' }}>
            Don't have an account?{' '}
          </span>
          <Link
            to="/signup"
            style={{
              fontFamily: 'var(--font-body)', fontSize: '0.85rem',
              fontWeight: 600, color: 'var(--color-accent)', textDecoration: 'none',
            }}
          >
            Create Account
          </Link>
        </div>
      </form>
    </AuthLayout>
  )
}
