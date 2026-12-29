import { useState } from 'react'
import { useNavigate, useLocation, Link } from 'react-router-dom'
import {
  Bell,
  ChevronDown,
  Code2,
  FileCode2,
  Flame,
  LayoutDashboard,
  LogOut,
  Menu,
  Search,
  Trophy,
  X,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { BrandLogo } from './ui/PlatformUI'

interface AppHeaderProps {
  activeTab?: string
}

const NAV_ITEMS = [
  { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/problems', label: 'Problems', icon: Code2 },
  { path: '/submissions', label: 'Submissions', icon: FileCode2 },
  { path: '/contests', label: 'Contests', icon: Trophy },
  { path: '/leaderboard', label: 'Leaderboard', icon: Flame },
] as const

export function AppHeader({ activeTab }: AppHeaderProps) {
  const navigate = useNavigate()
  const location = useLocation()
  const [notifOpen, setNotifOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const { displayName, initials, email, logout } = useAuth()

  const currentPath = activeTab || location.pathname

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <header
      className="sticky top-0 z-50 border-b border-[var(--cc-border)]"
      style={{
        backgroundColor: 'color-mix(in oklab, var(--cc-background) 92%, transparent)',
        backdropFilter: 'blur(12px)',
      }}
    >
      <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Left: Brand & Nav */}
        <div className="flex min-w-0 items-center gap-6 lg:gap-8">
          <BrandLogo size={30} to="/dashboard" />

          <nav aria-label="Student Portal" className="hidden items-center gap-1 lg:flex">
            {NAV_ITEMS.map(({ path, label, icon: Icon }) => {
              const isActive = currentPath.startsWith(path)
              return (
                <Link
                  key={path}
                  to={path}
                  className="inline-flex items-center gap-1.5 rounded-sm px-3 py-1.5 text-[13.5px] font-medium transition-colors"
                  style={{
                    color: isActive ? 'var(--cc-foreground)' : 'var(--cc-muted-foreground)',
                    background: isActive ? 'var(--cc-surface)' : 'transparent',
                    border: `1px solid ${isActive ? 'var(--cc-border)' : 'transparent'}`,
                  }}
                >
                  <Icon
                    className="size-3.5"
                    style={{ color: isActive ? 'var(--cc-signal-ink)' : 'currentColor' }}
                  />
                  <span>{label}</span>
                </Link>
              )
            })}
          </nav>
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-2.5">
          {/* Search */}
          <div className="relative hidden w-48 xl:block">
            <Search
              className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-[var(--cc-muted-foreground)]"
            />
            <input
              type="text"
              placeholder="Search problems..."
              onKeyDown={(e) => {
                if (e.key === 'Enter') navigate('/problems')
              }}
              className="w-full rounded-sm border border-[var(--cc-border)] bg-[var(--cc-card)] py-1.5 pl-8 pr-3 text-xs text-[var(--cc-foreground)] placeholder:text-[var(--cc-muted-foreground)]"
            />
          </div>

          {/* Notifications */}
          <div className="notif-wrapper">
            <button
              type="button"
              className="icon-btn"
              onClick={() => {
                setNotifOpen((v) => !v)
                setProfileOpen(false)
              }}
              aria-label="Notifications"
            >
              <Bell className="size-4" />
              <span className="unread-dot" />
            </button>
            <div className={`notif-popover ${notifOpen ? 'open' : ''}`}>
              <div className="notif-header">
                <span>Notifications</span>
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
            <button
              type="button"
              className="profile-btn"
              onClick={() => {
                setProfileOpen((v) => !v)
                setNotifOpen(false)
              }}
              title={email || displayName}
            >
              <div className="avatar">{initials}</div>
              <span className="profile-name hidden sm:inline">{displayName}</span>
              <ChevronDown className="size-3.5 text-[var(--cc-muted-foreground)]" />
            </button>
            <div className={`profile-dropdown ${profileOpen ? 'open' : ''}`}>
              <div className="mb-1 border-b border-[var(--cc-border)] px-2.5 pb-2.5 pt-1.5">
                <div className="text-[13px] font-semibold text-[var(--cc-foreground)]">{displayName}</div>
                {email && (
                  <div className="mt-0.5 truncate font-cc-mono text-[11px] text-[var(--cc-muted-foreground)]">
                    {email}
                  </div>
                )}
              </div>
              <div
                className="dropdown-item"
                onClick={() => {
                  setProfileOpen(false)
                  navigate('/dashboard')
                }}
              >
                <LayoutDashboard className="size-4 text-[var(--cc-muted-foreground)]" />
                Dashboard
              </div>
              <div
                className="dropdown-item"
                onClick={() => {
                  setProfileOpen(false)
                  navigate('/submissions')
                }}
              >
                <FileCode2 className="size-4 text-[var(--cc-muted-foreground)]" />
                Submissions
              </div>
              <div
                className="dropdown-item"
                onClick={() => {
                  setProfileOpen(false)
                  handleLogout()
                }}
                style={{ color: 'var(--cc-destructive)' }}
              >
                <LogOut className="size-4" />
                Sign Out
              </div>
            </div>
          </div>

          {/* Mobile Nav Toggle */}
          <button
            type="button"
            className="icon-btn lg:hidden"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          >
            {mobileOpen ? <X className="size-4" /> : <Menu className="size-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Nav */}
      {mobileOpen && (
        <nav
          aria-label="Mobile Navigation"
          className="border-t border-[var(--cc-border)] bg-[var(--cc-background)] px-4 py-3 lg:hidden"
        >
          <div className="flex flex-col gap-1">
            {NAV_ITEMS.map(({ path, label, icon: Icon }) => {
              const isActive = currentPath.startsWith(path)
              return (
                <Link
                  key={path}
                  to={path}
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2.5 rounded-sm px-3 py-2.5 text-sm font-medium"
                  style={{
                    color: isActive ? 'var(--cc-foreground)' : 'var(--cc-muted-foreground)',
                    background: isActive ? 'var(--cc-surface)' : 'transparent',
                    border: `1px solid ${isActive ? 'var(--cc-border)' : 'transparent'}`,
                  }}
                >
                  <Icon
                    className="size-4"
                    style={{ color: isActive ? 'var(--cc-signal-ink)' : 'currentColor' }}
                  />
                  <span>{label}</span>
                </Link>
              )
            })}
          </div>
        </nav>
      )}
    </header>
  )
}
