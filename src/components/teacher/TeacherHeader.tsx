import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { initialTeacherProfile } from '../../data/teacherMockData'

interface TeacherHeaderProps {
  title: string
  onToggleMobileMenu: () => void
}

export function TeacherHeader({ title, onToggleMobileMenu }: TeacherHeaderProps) {
  const navigate = useNavigate()
  const [notifOpen, setNotifOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)

  return (
    <header className="tch-topbar">
      <div className="tch-topbar-left">
        <button
          onClick={onToggleMobileMenu}
          style={{
            background: 'transparent',
            border: 'none',
            color: '#f8fafc',
            fontSize: '18px',
            cursor: 'pointer',
            display: 'none',
          }}
          className="tch-mobile-btn"
        >
          ☰
        </button>
        <h1 className="tch-page-title">{title}</h1>
      </div>

      <div className="tch-topbar-right">
        {/* Search */}
        <div className="tch-search-box">
          <span style={{ fontSize: '12px' }}>🔍</span>
          <input
            type="text"
            placeholder="Search students, problems, contests..."
            onKeyDown={(e) => {
              if (e.key === 'Enter') navigate('/teacher/problems')
            }}
          />
        </div>

        {/* Notifications */}
        <div style={{ position: 'relative' }}>
          <button
            onClick={() => setNotifOpen(!notifOpen)}
            style={{
              background: 'var(--color-surface2)',
              border: '1px solid var(--color-border)',
              borderRadius: '50%',
              width: '36px',
              height: '36px',
              color: '#f8fafc',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              position: 'relative',
            }}
          >
            🔔
            <span style={{
              position: 'absolute',
              top: '6px',
              right: '6px',
              width: '7px',
              height: '7px',
              borderRadius: '50%',
              background: 'var(--color-accent2)',
            }} />
          </button>

          {notifOpen && (
            <div style={{
              position: 'absolute',
              top: '44px',
              right: 0,
              width: '280px',
              background: 'var(--color-surface)',
              border: '1px solid var(--color-border)',
              borderRadius: '10px',
              padding: '12px',
              boxShadow: '0 12px 32px rgba(0,0,0,0.5)',
              zIndex: 100,
            }}>
              <div style={{ fontWeight: 700, fontSize: '13px', color: '#f8fafc', marginBottom: '8px' }}>
                Teacher Notifications
              </div>
              <div style={{ fontSize: '12px', color: 'var(--color-muted)', padding: '6px 0', borderBottom: '1px solid var(--color-border)' }}>
                📌 14 new submissions in Weekly Contest #42
              </div>
              <div style={{ fontSize: '12px', color: 'var(--color-muted)', padding: '6px 0' }}>
                👨‍🎓 Alex Rivers submitted LCA solution
              </div>
            </div>
          )}
        </div>

        {/* Profile Dropdown */}
        <div style={{ position: 'relative' }}>
          <div
            className="tch-profile-badge"
            onClick={() => setProfileOpen(!profileOpen)}
          >
            <div className="tch-avatar">{initialTeacherProfile.avatar}</div>
            <div style={{ textAlign: 'left', display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontSize: '13px', fontWeight: 600, color: '#f8fafc' }}>{initialTeacherProfile.name}</span>
              <span style={{ fontSize: '10px', color: 'var(--color-accent2)', fontWeight: 600 }}>{initialTeacherProfile.department}</span>
            </div>
            <span style={{ fontSize: '10px', color: 'var(--color-muted)' }}>▼</span>
          </div>

          {profileOpen && (
            <div style={{
              position: 'absolute',
              top: '48px',
              right: 0,
              width: '180px',
              background: 'var(--color-surface)',
              border: '1px solid var(--color-border)',
              borderRadius: '8px',
              padding: '6px',
              boxShadow: '0 12px 32px rgba(0,0,0,0.5)',
              zIndex: 100,
              display: 'flex',
              flexDirection: 'column',
              gap: '4px',
            }}>
              <div
                className="tch-nav-item"
                onClick={() => { setProfileOpen(false); navigate('/teacher/profile'); }}
              >
                👤 Profile
              </div>
              <div
                className="tch-nav-item"
                onClick={() => { setProfileOpen(false); navigate('/teacher/settings'); }}
              >
                ⚙️ Settings
              </div>
              <div
                className="tch-nav-item"
                onClick={() => navigate('/teacher/login')}
                style={{ color: 'var(--color-red)' }}
              >
                🚪 Sign Out
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
