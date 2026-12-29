import { useState, FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AlertCircle, ArrowRight, Check } from 'lucide-react'
import { AuthLayout } from '../../components/AuthLayout'
import {
  ccErrorAlertStyle,
  ccInputStyle,
  ccLabelStyle,
  ccPrimaryBtnStyle,
  ccSuccessAlertStyle,
} from '../../components/ui/PlatformUI'
import { api } from '../../services/api'

export function TeacherSignup() {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    college: '',
    department: 'Computer Science & Engineering',
    teacherId: '',
    phone: '',
    password: '',
    confirmPassword: '',
  })
  const [error, setError] = useState('')
  const [toast, setToast] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')

    if (!formData.fullName || !formData.email || !formData.password) {
      setError('Please fill in all required fields.')
      return
    }

    if (!formData.email.includes('@')) {
      setError('Please enter a valid email address.')
      return
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    setLoading(true)

    try {
      const username = formData.email.trim().split('@')[0] || formData.fullName.trim().toLowerCase().replace(/[^a-z0-9]/g, '')
      const res = await api.register(
        formData.fullName.trim(),
        formData.email.trim(),
        username,
        formData.password,
        'TEACHER',
        {
          college: formData.college.trim(),
          department: formData.department.trim(),
          teacherId: formData.teacherId.trim(),
          phone: formData.phone.trim(),
        }
      )

      if (!res.success) {
        setError(res.message || 'Teacher account registration failed.')
        return
      }

      setToast('Teacher account created successfully. Redirecting…')
      setTimeout(() => {
        navigate('/teacher/dashboard')
      }, 1000)
    } catch {
      setError('Network error. Failed to create teacher account.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout
      eyebrow="Faculty Registration"
      title="Create Your Teacher Account"
      subtitle="Manage students, coding problems, contests and performance from one place."
      maxWidth={560}
    >
      {toast && (
        <div style={{ ...ccSuccessAlertStyle, marginBottom: '16px' }} className="flex items-center justify-center gap-2">
          <Check className="size-4 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {error && (
        <div style={{ ...ccErrorAlertStyle, marginBottom: '16px' }}>
          <div className="flex items-start gap-2">
            <AlertCircle className="mt-0.5 size-4 shrink-0" />
            <span>{error}</span>
          </div>
          {(error.toLowerCase().includes('already exists') || error.toLowerCase().includes('log in')) && (
            <div className="mt-1.5 pl-6">
              <Link to="/teacher/login" className="font-semibold underline underline-offset-4">
                Click here to log in →
              </Link>
            </div>
          )}
        </div>
      )}

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          <div>
            <label htmlFor="ts-name" style={ccLabelStyle}>Full Name *</label>
            <input
              id="ts-name"
              type="text"
              placeholder="Dr. Rajesh Sharma"
              value={formData.fullName}
              onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
              style={ccInputStyle}
            />
          </div>
          <div>
            <label htmlFor="ts-email" style={ccLabelStyle}>Email Address *</label>
            <input
              id="ts-email"
              type="email"
              placeholder="faculty@college.edu"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              style={ccInputStyle}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          <div>
            <label htmlFor="ts-college" style={ccLabelStyle}>College / Institution *</label>
            <input
              id="ts-college"
              type="text"
              placeholder="Institution name"
              value={formData.college}
              onChange={(e) => setFormData({ ...formData, college: e.target.value })}
              style={ccInputStyle}
            />
          </div>
          <div>
            <label htmlFor="ts-dept" style={ccLabelStyle}>Department</label>
            <select
              id="ts-dept"
              value={formData.department}
              onChange={(e) => setFormData({ ...formData, department: e.target.value })}
              style={ccInputStyle}
            >
              <option>Computer Science &amp; Engineering</option>
              <option>Information Technology</option>
              <option>Electronics &amp; Communication</option>
              <option>Artificial Intelligence &amp; DS</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          <div>
            <label htmlFor="ts-id" style={ccLabelStyle}>Teacher / Employee ID *</label>
            <input
              id="ts-id"
              type="text"
              placeholder="EMP-XXXX"
              value={formData.teacherId}
              onChange={(e) => setFormData({ ...formData, teacherId: e.target.value })}
              style={ccInputStyle}
            />
          </div>
          <div>
            <label htmlFor="ts-phone" style={ccLabelStyle}>Phone Number</label>
            <input
              id="ts-phone"
              type="text"
              placeholder="Optional"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              style={ccInputStyle}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          <div>
            <label htmlFor="ts-pass" style={ccLabelStyle}>Password *</label>
            <input
              id="ts-pass"
              type="password"
              placeholder="••••••••"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              style={ccInputStyle}
            />
          </div>
          <div>
            <label htmlFor="ts-confirm" style={ccLabelStyle}>Confirm Password *</label>
            <input
              id="ts-confirm"
              type="password"
              placeholder="••••••••"
              value={formData.confirmPassword}
              onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
              style={ccInputStyle}
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          style={{ ...ccPrimaryBtnStyle, width: '100%', padding: '12px 18px', marginTop: '6px', opacity: loading ? 0.65 : 1 }}
        >
          <span>{loading ? 'Creating Account…' : 'Create Teacher Account'}</span>
          {!loading && <ArrowRight className="size-4" />}
        </button>

        <p className="mt-2 text-center text-sm text-[var(--cc-muted-foreground)]">
          Already have a teacher account?{' '}
          <Link to="/teacher/login" className="font-semibold text-[var(--cc-signal-ink)] hover:underline">
            Login
          </Link>
        </p>
      </form>
    </AuthLayout>
  )
}
