import { useState, FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AuthLayout } from '../../components/AuthLayout'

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

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    setError('')

    if (!formData.fullName || !formData.email || !formData.college || !formData.teacherId || !formData.password) {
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

    // Success simulation
    setToast('Teacher account created successfully.')
    setTimeout(() => {
      navigate('/teacher/dashboard')
    }, 1000)
  }

  return (
    <AuthLayout
      title="Create Your Teacher Account"
      subtitle="Manage students, coding problems, contests and performance from one place."
    >
      {toast && (
        <div style={{
          background: 'rgba(74, 222, 128, 0.12)',
          border: '1px solid rgba(74, 222, 128, 0.3)',
          color: 'var(--color-green)',
          padding: '10px 14px',
          borderRadius: '6px',
          fontSize: '13px',
          marginBottom: '16px',
          textAlign: 'center',
        }}>
          ✓ {toast}
        </div>
      )}

      {error && (
        <div style={{
          background: 'rgba(239, 68, 68, 0.12)',
          border: '1px solid rgba(239, 68, 68, 0.3)',
          color: 'var(--color-red)',
          padding: '10px 14px',
          borderRadius: '6px',
          fontSize: '13px',
          marginBottom: '16px',
        }}>
          ⚠️ {error}
        </div>
      )}

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '12px', color: 'var(--color-muted)', marginBottom: '6px' }}>Full Name *</label>
            <input
              type="text"
              className="tch-input"
              placeholder="Dr. Rajesh Sharma"
              value={formData.fullName}
              onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
            />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '12px', color: 'var(--color-muted)', marginBottom: '6px' }}>Email Address *</label>
            <input
              type="email"
              className="tch-input"
              placeholder="rajesh@college.edu"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            />
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '12px', color: 'var(--color-muted)', marginBottom: '6px' }}>College / Institution *</label>
            <input
              type="text"
              className="tch-input"
              placeholder="National Institute of Technology"
              value={formData.college}
              onChange={(e) => setFormData({ ...formData, college: e.target.value })}
            />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '12px', color: 'var(--color-muted)', marginBottom: '6px' }}>Department</label>
            <select
              className="tch-select"
              value={formData.department}
              onChange={(e) => setFormData({ ...formData, department: e.target.value })}
            >
              <option>Computer Science & Engineering</option>
              <option>Information Technology</option>
              <option>Electronics & Communication</option>
              <option>Artificial Intelligence & DS</option>
            </select>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '12px', color: 'var(--color-muted)', marginBottom: '6px' }}>Teacher / Employee ID *</label>
            <input
              type="text"
              className="tch-input"
              placeholder="EMP-9842"
              value={formData.teacherId}
              onChange={(e) => setFormData({ ...formData, teacherId: e.target.value })}
            />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '12px', color: 'var(--color-muted)', marginBottom: '6px' }}>Phone Number</label>
            <input
              type="text"
              className="tch-input"
              placeholder="+91 98765 43210"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            />
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '12px', color: 'var(--color-muted)', marginBottom: '6px' }}>Password *</label>
            <input
              type="password"
              className="tch-input"
              placeholder="••••••••"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '12px', color: 'var(--color-muted)', marginBottom: '6px' }}>Confirm Password *</label>
            <input
              type="password"
              className="tch-input"
              placeholder="••••••••"
              value={formData.confirmPassword}
              onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
            />
          </div>
        </div>

        <button type="submit" className="tch-btn tch-btn-primary" style={{ padding: '12px', marginTop: '8px', fontSize: '14px' }}>
          <span>Create Teacher Account</span>
        </button>

        <div style={{ textAlign: 'center', marginTop: '14px', fontSize: '13px', color: 'var(--color-muted)' }}>
          Already have a teacher account?{' '}
          <Link to="/teacher/login" style={{ color: 'var(--color-accent2)', fontWeight: 600, textDecoration: 'none' }}>
            Login
          </Link>
        </div>
      </form>
    </AuthLayout>
  )
}
