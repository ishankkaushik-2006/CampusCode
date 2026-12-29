import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { AuthLayout } from '../components/AuthLayout'
import { ccInputStyle, ccLabelStyle, ccPrimaryBtnStyle } from '../components/ui/PlatformUI'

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
    <AuthLayout
      eyebrow="Password Recovery"
      title="Forgot Password?"
      subtitle="Enter your registered email to receive a password reset link."
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        <div>
          <label htmlFor="forgot-email" style={ccLabelStyle}>Email Address</label>
          <input
            id="forgot-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@college.edu"
            style={ccInputStyle}
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          style={{ ...ccPrimaryBtnStyle, width: '100%', padding: '12px 18px', opacity: loading ? 0.65 : 1 }}
        >
          <span>{loading ? 'Sending Request…' : 'Send Reset Link'}</span>
          {!loading && <ArrowRight className="size-4" />}
        </button>

        <div className="text-center">
          <Link
            to="/login"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--cc-muted-foreground)] hover:text-[var(--cc-foreground)]"
          >
            <ArrowLeft className="size-4" /> Back to Login
          </Link>
        </div>
      </form>
    </AuthLayout>
  )
}
