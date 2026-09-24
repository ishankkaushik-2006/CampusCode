import React from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { AuthLayout } from '../components/AuthLayout'

export function VerifyEmailPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const email = (location.state as { email?: string })?.email || 'your email'

  return (
    <AuthLayout title="Check Your Email" subtitle={`We have sent password reset instructions to ${email}`}>
      <div style={{ textAlign: 'center', padding: '12px 0' }}>
        <div style={{
          width: '64px', height: '64px', borderRadius: '50%',
          background: 'rgba(34,211,238,0.1)', border: '1px solid rgba(34,211,238,0.3)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          margin: '0 auto 24px', color: 'var(--color-accent)',
        }}>
          <svg width="28" height="28" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/>
          </svg>
        </div>

        <p style={{
          fontFamily: 'var(--font-body)', fontSize: '0.9rem', color: 'var(--color-muted)',
          lineHeight: 1.6, marginBottom: '28px',
        }}>
          Click the link in the email to reset your password. If you don't see it, check your spam folder.
        </p>

        <button
          onClick={() => navigate('/reset-password')}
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
            marginBottom: '16px',
          }}
        >
          Proceed to Reset Password →
        </button>

        <Link
          to="/login"
          style={{
            fontFamily: 'var(--font-body)', fontSize: '0.85rem',
            fontWeight: 500, color: 'var(--color-muted)', textDecoration: 'none',
          }}
        >
          Back to Login
        </Link>
      </div>
    </AuthLayout>
  )
}
