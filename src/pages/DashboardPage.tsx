import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  ArrowUpRight,
  Bell,
  CheckCircle2,
  ChevronDown,
  CircleDot,
  Code2,
  Compass,
  FileCode2,
  Flame,
  LayoutDashboard,
  LogOut,
  Menu,
  Play,
  Target,
  TrendingUp,
  Trophy,
  Zap,
} from 'lucide-react'
import { api } from '../services/api'
import { useAuth } from '../context/AuthContext'
import { BrandLogo, DifficultyBadge, PageEyebrow, VerdictBadge } from '../components/ui/PlatformUI'

interface StudentProgressData {
  totalSolved: number
  easySolved: number
  mediumSolved: number
  hardSolved: number
  rating: number
  library: {
    totalProblems: number
    easy: number
    medium: number
    hard: number
  }
  topicProgress: {
    topic: string
    solved: number
    total: number
  }[]
  solvedProblems: {
    id: string
    slug?: string
    title: string
    difficulty: string
    category: string
    tags: string[]
  }[]
  recentAcceptedSubmissions: {
    id: string
    problemId: string
    problemTitle: string
    language: string
    runtime?: number
    createdAt: string
  }[]
}

const SIDEBAR_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, path: '/dashboard' },
  { id: 'problems', label: 'Problem Set', icon: Code2, path: '/problems' },
  { id: 'contests', label: 'Contests', icon: Trophy, path: '/contests' },
  { id: 'submissions', label: 'Submissions', icon: FileCode2, path: '/submissions' },
  { id: 'leaderboard', label: 'Leaderboard', icon: Flame, path: '/leaderboard' },
] as const

export function DashboardPage() {
  const navigate = useNavigate()
  const [activeNav, setActiveNav] = useState('dashboard')
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const { user, displayName, initials, email, logout } = useAuth()
  const [progress, setProgress] = useState<StudentProgressData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadDashboardData() {
      setLoading(true)
      try {
        const progRes = await api.getProgress()
        if (progRes.success && progRes.data) {
          setProgress(progRes.data)
        }
      } catch {
        // Fallback gracefully
      } finally {
        setLoading(false)
      }
    }
    loadDashboardData()
  }, [])

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const firstName = user?.name ? user.name.split(' ')[0] : displayName
  const totalSolved = progress?.totalSolved ?? user?.progress?.totalSolved ?? 0
  const totalLibrary = progress?.library?.totalProblems ?? 5

  const easyTotal = progress?.library?.easy ?? 0
  const easySolved = progress?.easySolved ?? 0
  const easyPct = easyTotal > 0 ? Math.min(100, Math.round((easySolved / easyTotal) * 100)) : 0

  const medTotal = progress?.library?.medium ?? 0
  const medSolved = progress?.mediumSolved ?? 0
  const medPct = medTotal > 0 ? Math.min(100, Math.round((medSolved / medTotal) * 100)) : 0

  const hardTotal = progress?.library?.hard ?? 0
  const hardSolved = progress?.hardSolved ?? 0
  const hardPct = hardTotal > 0 ? Math.min(100, Math.round((hardSolved / hardTotal) * 100)) : 0

  return (
    <div className="dash-app">
      {/* Mobile Sidebar Overlay */}
      <div
        className={`sidebar-overlay ${mobileDrawerOpen ? 'open' : ''}`}
        onClick={() => setMobileDrawerOpen(false)}
      />

      {/* Sidebar Navigation */}
      <aside className={`dash-sidebar ${mobileDrawerOpen ? 'drawer-open' : ''}`}>
        <div className="sidebar-header">
          <BrandLogo size={30} to="/" />
        </div>

        <nav className="sidebar-nav" aria-label="Student Navigation">
          {SIDEBAR_ITEMS.map(({ id, label, icon: Icon, path }) => (
            <div
              key={id}
              className={`nav-item ${activeNav === id ? 'active' : ''}`}
              onClick={() => {
                setActiveNav(id)
                setMobileDrawerOpen(false)
                navigate(path)
              }}
            >
              <span className="nav-icon">
                <Icon className="size-4" strokeWidth={1.75} />
              </span>
              <span>{label}</span>
            </div>
          ))}
        </nav>

        <div className="sidebar-footer">
          <button
            type="button"
            onClick={handleLogout}
            className="btn btn-ghost btn-full"
            style={{ fontSize: '13px', justifyContent: 'flex-start' }}
          >
            <LogOut className="size-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="dash-main">
        {/* Topbar Header */}
        <header className="dash-topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setMobileDrawerOpen(!mobileDrawerOpen)}
              aria-label="Toggle menu"
            >
              <Menu className="size-4" />
            </button>
            <span className="hidden font-cc-mono text-[11px] uppercase tracking-[0.12em] text-[var(--cc-muted-foreground)] sm:inline">
              Student Workspace
            </span>
          </div>

          <div className="topbar-right">
            <div className="notif-wrapper">
              <button
                type="button"
                className="icon-btn"
                onClick={() => {
                  setNotifOpen(!notifOpen)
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
                    <div className="notif-time">Contests</div>
                  </div>
                  <div className="notif-item">
                    <div className="notif-title">Practice library ready for Judge0</div>
                    <div className="notif-time">Platform</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="profile-wrapper">
              <button
                type="button"
                className="profile-btn"
                onClick={() => {
                  setProfileOpen(!profileOpen)
                  setNotifOpen(false)
                }}
                title={email || displayName}
              >
                <div className="avatar">{initials}</div>
                <span className="profile-name">{displayName}</span>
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
                <div className="dropdown-item" onClick={() => { setProfileOpen(false); navigate('/dashboard') }}>
                  <LayoutDashboard className="size-4 text-[var(--cc-muted-foreground)]" /> Dashboard
                </div>
                <div className="dropdown-item" onClick={() => { setProfileOpen(false); navigate('/submissions') }}>
                  <FileCode2 className="size-4 text-[var(--cc-muted-foreground)]" /> Submissions
                </div>
                <div
                  className="dropdown-item"
                  onClick={() => { setProfileOpen(false); handleLogout() }}
                  style={{ color: 'var(--cc-destructive)' }}
                >
                  <LogOut className="size-4" /> Sign Out
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Dashboard Body */}
        <div className="dash-content">
          {/* Welcome Banner */}
          <div className="welcome-card">
            <div className="welcome-text">
              <div className="mb-2.5">
                <PageEyebrow>Student Dashboard</PageEyebrow>
              </div>
              <h1>Welcome back, {firstName}.</h1>
              <p>
                You&apos;ve solved{' '}
                <strong className="text-[var(--cc-foreground)]">
                  {totalSolved} of {totalLibrary} problems
                </strong>{' '}
                in the CampusCode library. Pick your next challenge and keep moving.
              </p>
            </div>
            <div className="welcome-ctas">
              <button type="button" className="btn btn-signal" onClick={() => navigate('/problems')}>
                <Play className="size-3.5" />
                <span>Continue Practice</span>
              </button>
              <button type="button" className="btn btn-ghost" onClick={() => navigate('/contests')}>
                <Trophy className="size-3.5" />
                <span>Join Contest</span>
              </button>
            </div>
          </div>

          {/* Quick Stats Grid — Ruled paper style */}
          <div className="stats-grid-5">
            <div className="stat-card" onClick={() => navigate('/problems')} style={{ cursor: 'pointer' }}>
              <div className="stat-icon"><Target className="size-4" /></div>
              <div className="stat-val">{totalSolved} / {totalLibrary}</div>
              <div className="stat-lbl">Problems Solved</div>
              <div className="stat-sub">Overall Progress</div>
            </div>
            <div className="stat-card">
              <div className="stat-icon" style={{ color: 'var(--cc-pass-ink)' }}><CircleDot className="size-4" /></div>
              <div className="stat-val">{easySolved} / {easyTotal}</div>
              <div className="stat-lbl">Easy Solved</div>
              <div className="stat-sub">{easyPct}% completed</div>
            </div>
            <div className="stat-card">
              <div className="stat-icon" style={{ color: 'var(--cc-signal-ink)' }}><CircleDot className="size-4" /></div>
              <div className="stat-val">{medSolved} / {medTotal}</div>
              <div className="stat-lbl">Medium Solved</div>
              <div className="stat-sub" style={{ color: 'var(--cc-signal-ink)' }}>{medPct}% completed</div>
            </div>
            <div className="stat-card">
              <div className="stat-icon" style={{ color: 'var(--cc-destructive)' }}><CircleDot className="size-4" /></div>
              <div className="stat-val">{hardSolved} / {hardTotal}</div>
              <div className="stat-lbl">Hard Solved</div>
              <div className="stat-sub" style={{ color: 'var(--cc-muted-foreground)' }}>{hardPct}% completed</div>
            </div>
            <div className="stat-card" onClick={() => navigate('/leaderboard')} style={{ cursor: 'pointer' }}>
              <div className="stat-icon"><Zap className="size-4" /></div>
              <div className="stat-val">{progress?.rating ?? 1000} XP</div>
              <div className="stat-lbl">Coding Rating</div>
              <div className="stat-sub">Active Rank</div>
            </div>
          </div>

          {/* Two Column Layout */}
          <div className="dash-two-col">
            {/* Left Main Column */}
            <div className="dash-column">
              {/* Solved Problems */}
              <div className="widget-card">
                <div className="widget-header">
                  <div className="widget-title">
                    <CheckCircle2 className="size-4 text-[var(--cc-pass-ink)]" />
                    <span>My Solved Problems ({progress?.solvedProblems?.length || 0})</span>
                  </div>
                  <button
                    type="button"
                    className="widget-link inline-flex items-center gap-1"
                    onClick={() => navigate('/problems')}
                  >
                    Browse All <ArrowUpRight className="size-3.5" />
                  </button>
                </div>

                {loading ? (
                  <div className="py-6 text-center text-sm text-[var(--cc-muted-foreground)]">
                    Loading solved problems…
                  </div>
                ) : !progress?.solvedProblems || progress.solvedProblems.length === 0 ? (
                  <div className="empty-card">
                    <div className="empty-icon"><Target className="size-7" strokeWidth={1.5} /></div>
                    <div className="mb-1 font-cc-display text-base font-semibold text-[var(--cc-foreground)]">
                      No Problems Solved Yet
                    </div>
                    <p className="mx-auto mb-4 max-w-sm text-sm text-[var(--cc-muted-foreground)]">
                      Solve your first coding challenge from the Problem Library to track your
                      accepted solutions here.
                    </p>
                    <button type="button" className="btn btn-primary" onClick={() => navigate('/problems')}>
                      Explore Problems <ArrowRight className="size-3.5" />
                    </button>
                  </div>
                ) : (
                  <div className="probs-grid">
                    {progress.solvedProblems.map((prob) => (
                      <div
                        key={prob.id}
                        className="prob-card"
                        onClick={() => navigate(`/problems/${prob.id}`)}
                        style={{ cursor: 'pointer' }}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="prob-title">{prob.title}</div>
                          <DifficultyBadge level={prob.difficulty} />
                        </div>
                        <div className="prob-tags">
                          {Array.isArray(prob.tags) && prob.tags.map((t) => (
                            <span key={t} className="prob-tag">{t}</span>
                          ))}
                        </div>
                        <div className="prob-footer">
                          <span className="font-cc-mono text-[11px] font-medium text-[var(--cc-pass-ink)]">
                            ✓ Solved
                          </span>
                          <span className="inline-flex items-center gap-1 font-cc-mono text-[11px] font-medium text-[var(--cc-foreground)]">
                            Review <ArrowRight className="size-3" />
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Recent Accepted Submissions */}
              <div className="widget-card">
                <div className="widget-header">
                  <div className="widget-title">
                    <FileCode2 className="size-4 text-[var(--cc-signal-ink)]" />
                    <span>Recent Accepted Submissions</span>
                  </div>
                  <button
                    type="button"
                    className="widget-link inline-flex items-center gap-1"
                    onClick={() => navigate('/submissions')}
                  >
                    View All <ArrowUpRight className="size-3.5" />
                  </button>
                </div>

                <div className="sub-table-wrapper">
                  {loading ? (
                    <div className="py-6 text-center text-sm text-[var(--cc-muted-foreground)]">
                      Loading submissions…
                    </div>
                  ) : !progress?.recentAcceptedSubmissions || progress.recentAcceptedSubmissions.length === 0 ? (
                    <div className="py-8 text-center text-sm text-[var(--cc-muted-foreground)]">
                      No accepted submissions recorded yet. Submit a solution to see it here.
                    </div>
                  ) : (
                    <table className="sub-table">
                      <thead>
                        <tr>
                          <th>Status</th>
                          <th>Problem</th>
                          <th>Language</th>
                          <th>Runtime</th>
                          <th>Date</th>
                        </tr>
                      </thead>
                      <tbody>
                        {progress.recentAcceptedSubmissions.map((sub) => (
                          <tr
                            key={sub.id}
                            onClick={() => navigate(`/problems/${sub.problemId}`)}
                            style={{ cursor: 'pointer' }}
                          >
                            <td><VerdictBadge status="Accepted" /></td>
                            <td className="font-semibold">{sub.problemTitle}</td>
                            <td className="font-cc-mono text-xs">{sub.language}</td>
                            <td className="font-cc-mono text-xs text-[var(--cc-muted-foreground)]">
                              {sub.runtime !== undefined && sub.runtime !== null ? `${sub.runtime}ms` : '—'}
                            </td>
                            <td className="font-cc-mono text-xs text-[var(--cc-muted-foreground)]">
                              {sub.createdAt ? new Date(sub.createdAt).toLocaleDateString() : '—'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              </div>
            </div>

            {/* Right Column */}
            <div className="dash-column">
              {/* Difficulty Breakdown */}
              <div className="widget-card">
                <div className="widget-header">
                  <div className="widget-title">
                    <TrendingUp className="size-4 text-[var(--cc-signal-ink)]" />
                    <span>Difficulty Breakdown</span>
                  </div>
                </div>

                <div className="progress-group">
                  <div className="progress-item">
                    <div className="progress-header">
                      <span>Easy Problems</span>
                      <span className="font-cc-mono text-xs text-[var(--cc-pass-ink)]">{easySolved} / {easyTotal}</span>
                    </div>
                    <div className="progress-track">
                      <div className="progress-fill easy" style={{ width: `${easyPct}%` }} />
                    </div>
                  </div>

                  <div className="progress-item">
                    <div className="progress-header">
                      <span>Medium Problems</span>
                      <span className="font-cc-mono text-xs text-[var(--cc-signal-ink)]">{medSolved} / {medTotal}</span>
                    </div>
                    <div className="progress-track">
                      <div className="progress-fill medium" style={{ width: `${medPct}%` }} />
                    </div>
                  </div>

                  <div className="progress-item">
                    <div className="progress-header">
                      <span>Hard Problems</span>
                      <span className="font-cc-mono text-xs text-[var(--cc-foreground)]">{hardSolved} / {hardTotal}</span>
                    </div>
                    <div className="progress-track">
                      <div className="progress-fill hard" style={{ width: `${hardPct}%` }} />
                    </div>
                  </div>
                </div>
              </div>

              {/* Topic-Wise Progress */}
              <div className="widget-card">
                <div className="widget-header">
                  <div className="widget-title">
                    <Compass className="size-4 text-[var(--cc-signal-ink)]" />
                    <span>Topic-Wise Progress</span>
                  </div>
                </div>

                <div className="flex flex-col gap-3">
                  {progress?.topicProgress && progress.topicProgress.length > 0 ? (
                    progress.topicProgress.map((tp) => {
                      const pct = tp.total > 0 ? Math.min(100, Math.round((tp.solved / tp.total) * 100)) : 0
                      return (
                        <div key={tp.topic} className="border-b border-[var(--cc-border)] pb-3 last:border-b-0 last:pb-0">
                          <div className="mb-1.5 flex items-center justify-between gap-2">
                            <span className="text-[13px] font-medium text-[var(--cc-foreground)]">
                              {tp.topic}
                            </span>
                            <span className="font-cc-mono text-xs text-[var(--cc-muted-foreground)]">
                              {tp.solved} / {tp.total}
                            </span>
                          </div>
                          <div className="flex h-1.5 overflow-hidden rounded-[2px] text-[var(--cc-ink)]">
                            <span
                              style={{
                                width: `${pct}%`,
                                background: pct === 100 ? 'var(--cc-pass)' : 'var(--cc-signal)',
                                transition: 'width 0.35s ease',
                              }}
                            />
                            <span className="cc-hatch-bar flex-1 opacity-50" />
                          </div>
                        </div>
                      )
                    })
                  ) : (
                    <div className="py-3 text-xs text-[var(--cc-muted-foreground)]">
                      Topic metrics will appear once progress data loads.
                    </div>
                  )}
                </div>
              </div>

              {/* Quick Leaderboard Snapshot */}
              <div className="widget-card">
                <div className="widget-header">
                  <div className="widget-title">
                    <Trophy className="size-4 text-[var(--cc-signal-ink)]" />
                    <span>Leaderboard</span>
                  </div>
                  <button
                    type="button"
                    className="widget-link inline-flex items-center gap-1"
                    onClick={() => navigate('/leaderboard')}
                  >
                    Full Board <ArrowUpRight className="size-3.5" />
                  </button>
                </div>

                <div className="leader-list">
                  {[
                    { rank: 1, name: 'Rohan Sharma', score: '3,450 XP' },
                    { rank: 2, name: 'Priya Verma', score: '3,120 XP' },
                    { rank: 3, name: 'Karan Patel', score: '2,980 XP' },
                    { rank: '—', name: `${firstName} (You)`, score: `${progress?.rating ?? 1000} XP`, highlight: true },
                  ].map((l, i) => (
                    <div
                      key={i}
                      className={`leader-row ${l.highlight ? 'highlight' : ''}`}
                      onClick={() => navigate('/leaderboard')}
                      style={{ cursor: 'pointer' }}
                    >
                      <span
                        className="rank-badge"
                        style={{ color: l.rank === 1 ? 'var(--cc-signal-ink)' : 'var(--cc-muted-foreground)' }}
                      >
                        {l.rank}
                      </span>
                      <span className="flex-1 truncate">{l.name}</span>
                      <span className="font-cc-mono text-xs">{l.score}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
