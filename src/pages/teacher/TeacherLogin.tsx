import { useState, FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AuthLayout } from '../../components/AuthLayout'

export function TeacherLogin() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('rajesh.sharma@campuscode.edu')
  const [password, setPassword] = useState('password123')
  const [error, setError] = useState('')

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!email || !password) {
      setError('Please enter your credentials.')
      return
    }
    navigate('/teacher/dashboard')
  }

  return (
    <AuthLayout
      title="Teacher Portal Login"
      subtitle="Access your college problem sets, student analytics, and contest management."
    >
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

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div>
          <label style={{ display: 'block', fontSize: '12px', color: 'var(--color-muted)', marginBottom: '6px' }}>Teacher Email</label>
          <input
            type="email"
            className="tch-input"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="teacher@college.edu"
          />
        </div>

        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
            <label style={{ fontSize: '12px', color: 'var(--color-muted)' }}>Password</label>
            <Link to="/forgot-password" style={{ fontSize: '11px', color: 'var(--color-accent2)', textDecoration: 'none' }}>
              Forgot password?
            </Link>
          </div>
          <input
            type="password"
            className="tch-input"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
          />
        </div>

        <button type="submit" className="tch-btn tch-btn-primary" style={{ padding: '12px', marginTop: '6px', fontSize: '14px' }}>
          <span>Login as Teacher</span>
        </button>

        <div style={{ textAlign: 'center', marginTop: '12px', fontSize: '13px', color: 'var(--color-muted)' }}>
          Don't have a teacher account?{' '}
          <Link to="/teacher/signup" style={{ color: 'var(--color-accent2)', fontWeight: 600, textDecoration: 'none' }}>
            Create Teacher Account
          </Link>
        </div>
      </form>
    </AuthLayout>
  )
}
