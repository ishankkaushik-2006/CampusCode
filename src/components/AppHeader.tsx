import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'

interface AppHeaderProps {
  activeTab?: string
}

export function AppHeader({ activeTab }: AppHeaderProps) {
  const navigate = useNavigate()
  const location = useLocation()
  const [notifOpen, setNotifOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)

  const currentPath = activeTab || location.pathname

  const handleLogout = () => {
    navigate('/')
  }

  return (
    <header className="dash-topbar" style={{
      position: 'sticky', top: 0, zIndex: 90,
      background: 'rgba(7, 10, 18, 0.88)',
      backdropFilter: 'blur(16px)',
      borderBottom: '1px solid var(--color-border)',
      padding: '0 32px',
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      height: '64px',
    }}>
      {/* Brand & App Navigation */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '32px' }}>
        <Link to="/dashboard" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{
            width: '30px', height: '30px', borderRadius: '8px',
            background: 'linear-gradient(135deg, var(--color-accent), var(--color-accent2))',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 0 10px rgba(34,211,238,0.25)',
          }}>
            <svg width="15" height="15" fill="none" viewBox="0 0 14 14">
              <path d="M2 4l4 3-4 3" stroke="#080c14" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M8 10h4" stroke="#080c14" strokeWidth="2" strokeLinecap="round"/>
            </svg>
          </div>
          <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.1rem', color: '#f8fafc' }}>
            Campus<span style={{ color: 'var(--color-accent)' }}>Code</span>
          </span>
        </Link>

        <nav style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          {[
            { path: '/dashboard', label: 'Dashboard', icon: '📊' },
            { path: '/problems', label: 'Problems', icon: '💻' },
            { path: '/submissions', label: 'Submissions', icon: '📝' },
            { path: '/contests', label: 'Contests', icon: '🏆' },
            { path: '/leaderboard', label: 'Leaderboard', icon: '🔥' },
          ].map((item) => {
            const isActive = currentPath.startsWith(item.path)
            return (
              <Link
                key={item.path}
                to={item.path}
                style={{
                  fontFamily: 'var(--font-body)',
                  fontSize: '0.85rem',
                  fontWeight: isActive ? 600 : 500,
                  color: isActive ? 'var(--color-accent)' : 'var(--color-muted)',
                  textDecoration: 'none',
                  padding: '6px 12px',
                  borderRadius: '6px',
                  background: isActive ? 'rgba(34,211,238,0.08)' : 'transparent',
                  border: `1px solid ${isActive ? 'rgba(34,211,238,0.25)' : 'transparent'}`,
                  transition: 'all 0.15s ease',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                }}
              >
                <span>{item.icon}</span>
                <span>{item.label}</span>
              </Link>
            )
          })}
        </nav>
      </div>

      {/* Right Controls */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        {/* Search */}
        <div style={{ position: 'relative', width: '220px' }}>
          <input
            type="text"
            placeholder="Search problems..."
            style={{
              width: '100%',
              padding: '7px 12px 7px 32px',
              borderRadius: '8px',
              background: 'rgba(255,255,255,0.03)',
              border: '1px solid var(--color-border)',
              color: '#f8fafc',
              fontSize: '0.82rem',
              fontFamily: 'var(--font-body)',
              outline: 'none',
            }}
          />
          <span style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', fontSize: '12px', color: 'var(--color-muted)' }}>
            🔍
          </span>
        </div>

        {/* Notifications */}
        <div className="notif-wrapper">
          <button className="icon-btn" onClick={() => setNotifOpen(!notifOpen)}>
            🔔
            <span className="unread-dot" />
          </button>
          <div className={`notif-popover ${notifOpen ? 'open' : ''}`}>
            <div className="notif-header">
              <span>Notifications</span>
              <span style={{ fontSize: '11px', color: 'var(--color-accent)', cursor: 'pointer' }}>Mark read</span>
            </div>
            <div className="notif-list">
              <div className="notif-item unread">
                <div className="notif-title">Weekly Challenge #42 is Live!</div>
                <div className="notif-time">10 mins ago</div>
              </div>
              <div className="notif-item">
                <div className="notif-title">Solution accepted for Two Sum</div>
                <div className="notif-time">Yesterday</div>
              </div>
            </div>
          </div>
        </div>

        {/* Profile Dropdown */}
        <div className="profile-wrapper">
          <button className="profile-btn" onClick={() => setProfileOpen(!profileOpen)}>
            <div className="avatar">AR</div>
            <span className="profile-name">Alex Rivers</span>
            <span style={{ fontSize: '10px', color: 'var(--color-muted)' }}>▼</span>
          </button>
          <div className={`profile-dropdown ${profileOpen ? 'open' : ''}`}>
            <div className="dropdown-item" onClick={() => navigate('/dashboard')}>📊 Dashboard</div>
            <div className="dropdown-item" onClick={() => navigate('/submissions')}>📝 Submissions</div>
            <div className="dropdown-item" onClick={handleLogout} style={{ color: '#ef4444' }}>🚪 Sign Out</div>
          </div>
        </div>
      </div>
    </header>
  )
}
