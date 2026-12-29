import { useNavigate, useLocation } from 'react-router-dom'
import {
  BarChart3,
  Code2,
  FileCode2,
  FlaskConical,
  LayoutDashboard,
  LogOut,
  Settings,
  Trophy,
  User,
  Users,
} from 'lucide-react'
import { clearAuth } from '../../services/api'
import { BrandLogo } from '../ui/PlatformUI'

interface TeacherSidebarProps {
  mobileOpen: boolean
  setMobileOpen: (open: boolean) => void
}

const NAV_ITEMS = [
  { path: '/teacher/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/teacher/students', label: 'Students', icon: Users },
  { path: '/teacher/problems', label: 'Problems', icon: Code2 },
  { path: '/teacher/test-cases', label: 'Test Cases', icon: FlaskConical },
  { path: '/teacher/contests', label: 'Contests', icon: Trophy },
  { path: '/teacher/submissions', label: 'Submissions', icon: FileCode2 },
  { path: '/teacher/analytics', label: 'Analytics', icon: BarChart3 },
] as const

const BOTTOM_ITEMS = [
  { path: '/teacher/profile', label: 'Profile', icon: User },
  { path: '/teacher/settings', label: 'Settings', icon: Settings },
] as const

export function TeacherSidebar({ mobileOpen, setMobileOpen }: TeacherSidebarProps) {
  const navigate = useNavigate()
  const location = useLocation()

  const handleLogout = () => {
    clearAuth('TEACHER')
    navigate('/teacher/login')
  }

  return (
    <>
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'color-mix(in oklab, var(--cc-ink) 55%, transparent)',
            backdropFilter: 'blur(3px)',
            zIndex: 89,
          }}
        />
      )}

      <aside className={`tch-sidebar ${mobileOpen ? 'open' : ''}`}>
        <div className="tch-sidebar-header">
          <BrandLogo size={28} to="/" />
          <span className="tch-role-badge">Faculty</span>
        </div>

        <nav className="tch-sidebar-nav" aria-label="Teacher Navigation">
          {NAV_ITEMS.map(({ path, label, icon: Icon }) => {
            const isActive = location.pathname === path || location.pathname.startsWith(`${path}/`)
            return (
              <div
                key={path}
                className={`tch-nav-item ${isActive ? 'active' : ''}`}
                onClick={() => {
                  setMobileOpen(false)
                  navigate(path)
                }}
              >
                <span className="tch-nav-icon">
                  <Icon className="size-4" strokeWidth={1.75} />
                </span>
                <span>{label}</span>
              </div>
            )
          })}

          <div
            className="font-cc-mono"
            style={{
              margin: '18px 0 6px 12px',
              fontSize: '10px',
              color: 'var(--cc-muted-foreground)',
              textTransform: 'uppercase',
              letterSpacing: '0.1em',
            }}
          >
            Management
          </div>

          {BOTTOM_ITEMS.map(({ path, label, icon: Icon }) => {
            const isActive = location.pathname === path
            return (
              <div
                key={path}
                className={`tch-nav-item ${isActive ? 'active' : ''}`}
                onClick={() => {
                  setMobileOpen(false)
                  navigate(path)
                }}
              >
                <span className="tch-nav-icon">
                  <Icon className="size-4" strokeWidth={1.75} />
                </span>
                <span>{label}</span>
              </div>
            )
          })}
        </nav>

        <div className="tch-sidebar-footer">
          <button
            type="button"
            onClick={handleLogout}
            className="tch-btn tch-btn-ghost"
            style={{ width: '100%', justifyContent: 'flex-start' }}
          >
            <LogOut className="size-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>
    </>
  )
}
