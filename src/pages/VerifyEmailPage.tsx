import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Mail } from 'lucide-react'
import { AuthLayout } from '../components/AuthLayout'
import { ccPrimaryBtnStyle } from '../components/ui/PlatformUI'

export function VerifyEmailPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const email = (location.state as { email?: string })?.email || 'your email'

  return (
    <AuthLayout
      eyebrow="Email Verification"
      title="Check Your Email"
      subtitle={`We have sent password reset instructions to ${email}.`}
    >
      <div className="py-2 text-center">
        <div
          className="mx-auto mb-5 flex size-14 items-center justify-center rounded-sm border border-[var(--cc-border)] bg-[var(--cc-surface)] text-[var(--cc-signal-ink)]"
        >
          <Mail className="size-6" strokeWidth={1.75} />
        </div>

        <p className="mb-6 text-sm leading-relaxed text-[var(--cc-muted-foreground)]">
          Click the link in the email to reset your password. If you don't see it, check your spam
          folder.
        </p>

        <button
          type="button"
          onClick={() => navigate('/reset-password')}
          style={{ ...ccPrimaryBtnStyle, width: '100%', padding: '12px 18px', marginBottom: '16px' }}
        >
          <span>Proceed to Reset Password</span>
          <ArrowRight className="size-4" />
        </button>

        <Link
          to="/login"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--cc-muted-foreground)] hover:text-[var(--cc-foreground)]"
        >
          <ArrowLeft className="size-4" /> Back to Login
        </Link>
      </div>
    </AuthLayout>
  )
}
