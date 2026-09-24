import { Link, useNavigate, useLocation } from 'react-router-dom'

interface TeacherSidebarProps {
  mobileOpen: boolean
  setMobileOpen: (open: boolean) => void
}

export function TeacherSidebar({ mobileOpen, setMobileOpen }: TeacherSidebarProps) {
  const navigate = useNavigate()
  const location = useLocation()

  const navItems = [
    { path: '/teacher/dashboard', label: 'Dashboard', icon: '📊' },
    { path: '/teacher/students', label: 'Students', icon: '👨‍🎓' },
    { path: '/teacher/problems', label: 'Problems', icon: '💻' },
    { path: '/teacher/test-cases', label: 'Test Cases', icon: '🧪' },
    { path: '/teacher/contests', label: 'Contests', icon: '🏆' },
    { path: '/teacher/submissions', label: 'Submissions', icon: '📝' },
    { path: '/teacher/analytics', label: 'Analytics', icon: '📈' },
  ]

  const bottomItems = [
    { path: '/teacher/profile', label: 'Profile', icon: '👤' },
    { path: '/teacher/settings', label: 'Settings', icon: '⚙️' },
  ]

  const handleLogout = () => {
    navigate('/teacher/login')
  }

  return (
    <>
      {/* Mobile Backdrop */}
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.6)',
            backdropFilter: 'blur(4px)',
            zIndex: 89,
          }}
        />
      )}

      <aside className={`tch-sidebar ${mobileOpen ? 'open' : ''}`}>
        <div className="tch-sidebar-header">
          <Link to="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{
              width: '28px', height: '28px', borderRadius: '6px',
              background: 'linear-gradient(135deg, var(--color-accent2), var(--color-accent))',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontWeight: 800, color: '#080c14', fontSize: '14px',
            }}>⚡</div>
            <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.1rem', color: '#f8fafc' }}>
              Campus<span style={{ color: 'var(--color-accent2)' }}>Code</span>
            </span>
          </Link>
          <span className="tch-role-badge">Teacher</span>
        </div>

        <nav className="tch-sidebar-nav">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path || location.pathname.startsWith(`${item.path}/`)
            return (
              <div
                key={item.path}
                className={`tch-nav-item ${isActive ? 'active' : ''}`}
                onClick={() => {
                  setMobileOpen(false)
                  navigate(item.path)
                }}
              >
                <span className="tch-nav-icon">{item.icon}</span>
                <span>{item.label}</span>
              </div>
            )
          })}

          <div style={{ margin: '16px 0 8px 12px', fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--color-muted)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
            Management
          </div>

          {bottomItems.map((item) => {
            const isActive = location.pathname === item.path
            return (
              <div
                key={item.path}
                className={`tch-nav-item ${isActive ? 'active' : ''}`}
                onClick={() => {
                  setMobileOpen(false)
                  navigate(item.path)
                }}
              >
                <span className="tch-nav-icon">{item.icon}</span>
                <span>{item.label}</span>
              </div>
            )
          })}
        </nav>

        <div className="tch-sidebar-footer">
          <button
            onClick={handleLogout}
            className="tch-btn tch-btn-ghost"
            style={{ width: '100%', justifyContent: 'flex-start' }}
          >
            <span>🚪</span>
            <span>Sign Out</span>
          </button>
        </div>
      </aside>
    </>
  )
}
