import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Bell, ChevronDown, LogOut, Menu, Search, Settings, User } from 'lucide-react'
import { api, getStoredUser, clearAuth } from '../../services/api'

interface TeacherHeaderProps {
  title: string
  onToggleMobileMenu: () => void
}

export function TeacherHeader({ title, onToggleMobileMenu }: TeacherHeaderProps) {
  const navigate = useNavigate()
  const [notifOpen, setNotifOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)

  const stored = getStoredUser('TEACHER')
  const [teacherName, setTeacherName] = useState<string>(stored?.name || 'Teacher')
  const [department, setDepartment] = useState<string>('Faculty Member')

  useEffect(() => {
    let isMounted = true
    async function loadProfile() {
      const u = getStoredUser('TEACHER')
      if (u?.name) {
        setTeacherName(u.name)
      }
      try {
        const res = await api.getTeacherProfile()
        if (isMounted && res.success && res.data?.profile) {
          if (res.data.profile.name) {
            setTeacherName(res.data.profile.name)
          }
          if (res.data.profile.department) {
            setDepartment(res.data.profile.department)
          }
        }
      } catch {
        // preserve local storage user
      }
    }
    loadProfile()
    return () => {
      isMounted = false
    }
  }, [])

  const avatar =
    (teacherName || 'Teacher')
      .trim()
      .split(/\s+/)
      .map((p) => p[0])
      .filter(Boolean)
      .join('')
      .substring(0, 2)
      .toUpperCase() || 'TC'

  const handleLogout = () => {
    clearAuth('TEACHER')
    navigate('/teacher/login')
  }

  return (
    <header className="tch-topbar">
      <div className="tch-topbar-left">
        <button
          type="button"
          onClick={onToggleMobileMenu}
          aria-label="Toggle menu"
          className="tch-mobile-btn icon-btn"
        >
          <Menu className="size-4" />
        </button>
        <h1 className="tch-page-title">{title}</h1>
      </div>

      <div className="tch-topbar-right">
        {/* Search */}
        <div className="tch-search-box">
          <Search className="size-3.5 shrink-0 text-[var(--cc-muted-foreground)]" />
          <input
            type="text"
            placeholder="Search students, problems..."
            onKeyDown={(e) => {
              if (e.key === 'Enter') navigate('/teacher/problems')
            }}
          />
        </div>

        {/* Notifications */}
        <div style={{ position: 'relative' }}>
          <button
            type="button"
            onClick={() => {
              setNotifOpen(!notifOpen)
              setProfileOpen(false)
            }}
            aria-label="Notifications"
            className="icon-btn"
          >
            <Bell className="size-4" />
            <span className="unread-dot" />
          </button>

          {notifOpen && (
            <div className="notif-popover open">
              <div className="notif-header">
                <span>Faculty Updates</span>
                <button
                  type="button"
                  onClick={() => setNotifOpen(false)}
                  className="text-[11px] font-medium normal-case tracking-normal text-[var(--cc-signal-ink)] hover:underline"
                >
                  Close
                </button>
              </div>
              <div className="notif-list">
                <div className="notif-item unread">
                  <div className="notif-title">Recent submissions are ready to review</div>
                  <div className="notif-time">Teacher Portal</div>
                </div>
                <div className="notif-item">
                  <div className="notif-title">Manage test cases and problem sets</div>
                  <div className="notif-time">Platform</div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Profile Dropdown */}
        <div style={{ position: 'relative' }}>
          <div
            className="tch-profile-badge"
            onClick={() => {
              setProfileOpen(!profileOpen)
              setNotifOpen(false)
            }}
          >
            <div className="tch-avatar">{avatar}</div>
            <div className="hidden text-left sm:flex sm:flex-col">
              <span className="text-[13px] font-semibold leading-tight text-[var(--cc-foreground)]">
                {teacherName}
              </span>
              <span className="font-cc-mono text-[10px] font-medium text-[var(--cc-signal-ink)]">
                {department}
              </span>
            </div>
            <ChevronDown className="size-3.5 text-[var(--cc-muted-foreground)]" />
          </div>

          {profileOpen && (
            <div
              className="profile-dropdown open"
              style={{ width: '190px' }}
            >
              <div
                className="dropdown-item"
                onClick={() => {
                  setProfileOpen(false)
                  navigate('/teacher/profile')
                }}
              >
                <User className="size-4 text-[var(--cc-muted-foreground)]" />
                Profile
              </div>
              <div
                className="dropdown-item"
                onClick={() => {
                  setProfileOpen(false)
                  navigate('/teacher/settings')
                }}
              >
                <Settings className="size-4 text-[var(--cc-muted-foreground)]" />
                Settings
              </div>
              <div
                className="dropdown-item"
                onClick={handleLogout}
                style={{ color: 'var(--cc-destructive)' }}
              >
                <LogOut className="size-4" />
                Sign Out
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
