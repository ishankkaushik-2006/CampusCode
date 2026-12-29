import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { TeacherLayout } from '../../components/teacher/TeacherLayout'
import { api } from '../../services/api'

interface DashboardStats {
  totalStudents: number
  activeStudents: number
  newStudentsThisMonth: number
  problemsCreated: number
  totalProblemsInLibrary: number
  totalSubmissions: number
  submissionsThisWeek: number
  acceptedSubmissions: number
  overallAcceptanceRate: string
  activeContests: number
}

interface RecentSubmissionItem {
  id: string
  studentName: string
  studentEmail: string
  problemTitle: string
  language: string
  status: string
  statusCode?: string
  submittedAt: string
}

interface TopPerformerItem {
  id: string
  name: string
  email: string
  department: string
  problemsSolved: number
  contestRating: number
  avatarColor: string
}

export function TeacherDashboard() {
  const navigate = useNavigate()

  const [stats, setStats] = useState<DashboardStats>({
    totalStudents: 0,
    activeStudents: 0,
    newStudentsThisMonth: 0,
    problemsCreated: 0,
    totalProblemsInLibrary: 0,
    totalSubmissions: 0,
    submissionsThisWeek: 0,
    acceptedSubmissions: 0,
    overallAcceptanceRate: '0%',
    activeContests: 0
  })

  const [recentSubmissions, setRecentSubmissions] = useState<RecentSubmissionItem[]>([])
  const [topPerformers, setTopPerformers] = useState<TopPerformerItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const loadDashboardData = async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await api.getTeacherDashboard()
      if (res.success && res.data) {
        if (res.data.stats) setStats(res.data.stats)
        if (Array.isArray(res.data.recentSubmissions)) setRecentSubmissions(res.data.recentSubmissions)
        if (Array.isArray(res.data.topPerformers)) setTopPerformers(res.data.topPerformers)
      } else {
        setError(res.message || 'Failed to load dashboard data.')
      }
    } catch {
      setError('Network error while connecting to teacher dashboard services.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadDashboardData()
  }, [])

  return (
    <TeacherLayout title="Teacher Overview">
      {/* 6 Statistic Cards */}
      <div className="tch-stats-grid">
        <div className="tch-stat-card">
          <div className="tch-stat-header">
            <span className="tch-stat-label">Total Students</span>
            <span className="tch-stat-icon">👨‍🎓</span>
          </div>
          <div className="tch-stat-value">{loading ? '...' : stats.totalStudents}</div>
          <span style={{ fontSize: '11px', color: 'var(--color-green)' }}>
            +{stats.newStudentsThisMonth} enrolled this month
          </span>
        </div>

        <div className="tch-stat-card">
          <div className="tch-stat-header">
            <span className="tch-stat-label">Active Students</span>
            <span className="tch-stat-icon">🔥</span>
          </div>
          <div className="tch-stat-value">{loading ? '...' : stats.activeStudents}</div>
          <span style={{ fontSize: '11px', color: 'var(--color-muted)' }}>
            {stats.totalStudents > 0 ? `${Math.round((stats.activeStudents / stats.totalStudents) * 100)}% active in 30 days` : '0 active'}
          </span>
        </div>

        <div className="tch-stat-card">
          <div className="tch-stat-header">
            <span className="tch-stat-label">Problems Created</span>
            <span className="tch-stat-icon">💻</span>
          </div>
          <div className="tch-stat-value">{loading ? '...' : stats.problemsCreated}</div>
          <span style={{ fontSize: '11px', color: 'var(--color-accent2)' }}>
            In library repository
          </span>
        </div>

        <div className="tch-stat-card">
          <div className="tch-stat-header">
            <span className="tch-stat-label">Total Submissions</span>
            <span className="tch-stat-icon">📝</span>
          </div>
          <div className="tch-stat-value">{loading ? '...' : stats.totalSubmissions.toLocaleString()}</div>
          <span style={{ fontSize: '11px', color: 'var(--color-accent)' }}>
            +{stats.submissionsThisWeek} this week
          </span>
        </div>

        <div className="tch-stat-card">
          <div className="tch-stat-header">
            <span className="tch-stat-label">Active Contests</span>
            <span className="tch-stat-icon">🏆</span>
          </div>
          <div className="tch-stat-value">{loading ? '...' : stats.activeContests}</div>
          <span style={{ fontSize: '11px', color: 'var(--color-orange)' }}>
            Department contests
          </span>
        </div>

        <div className="tch-stat-card">
          <div className="tch-stat-header">
            <span className="tch-stat-label">Acceptance Rate</span>
            <span className="tch-stat-icon">🎯</span>
          </div>
          <div className="tch-stat-value">{loading ? '...' : stats.overallAcceptanceRate}</div>
          <span style={{ fontSize: '11px', color: 'var(--color-green)' }}>
            Average student accuracy
          </span>
        </div>
      </div>

      {error && (
        <div style={{
          background: 'rgba(239, 68, 68, 0.12)',
          border: '1px solid rgba(239, 68, 68, 0.3)',
          color: 'var(--color-red)',
          padding: '12px 16px',
          borderRadius: '8px',
          fontSize: '13px',
          marginBottom: '24px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <span>⚠️ {error}</span>
          <button
            onClick={loadDashboardData}
            className="tch-btn tch-btn-ghost"
            style={{ padding: '4px 8px', fontSize: '12px' }}
          >
            Retry
          </button>
        </div>
      )}

      {/* Two Grid Layout */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '24px' }}>
        {/* Left: Recent Submissions */}
        <div className="tch-card">
          <div className="tch-card-header">
            <h2 className="tch-card-title">
              <span>📝 Recent Submissions</span>
            </h2>
            <button
              className="tch-btn tch-btn-ghost"
              onClick={() => navigate('/teacher/submissions')}
              style={{ fontSize: '12px', padding: '6px 12px' }}
            >
              View All Submissions →
            </button>
          </div>

          <div className="tch-table-wrapper">
            <table className="tch-table">
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Problem</th>
                  <th>Language</th>
                  <th>Status</th>
                  <th>Submitted At</th>
                </tr>
              </thead>
              <tbody>
                {recentSubmissions.map((sub) => (
                  <tr key={sub.id}>
                    <td>
                      <div style={{ fontWeight: 600, color: 'var(--cc-foreground)' }}>{sub.studentName}</div>
                      <div style={{ fontSize: '11px', color: 'var(--color-muted)' }}>{sub.studentEmail}</div>
                    </td>
                    <td style={{ fontWeight: 500 }}>{sub.problemTitle}</td>
                    <td style={{ fontFamily: 'var(--font-mono)', fontSize: '12px' }}>{sub.language}</td>
                    <td>
                      <span className={`tch-status-${sub.status === 'Accepted' ? 'accepted' : sub.status === 'Wrong Answer' ? 'wa' : sub.status === 'Time Limit Exceeded' ? 'tle' : 'ce'}`} style={{ fontWeight: 600 }}>
                        {sub.status === 'Accepted' ? '✓ Accepted' : sub.status === 'Wrong Answer' ? '✗ Wrong Answer' : sub.status === 'Time Limit Exceeded' ? '⏱ TLE' : '⚠️ CE'}
                      </span>
                    </td>
                    <td style={{ fontSize: '12px', color: 'var(--color-muted)' }}>{sub.submittedAt}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            {!loading && recentSubmissions.length === 0 && (
              <div style={{
                padding: '40px 20px',
                textAlign: 'center',
                color: 'var(--color-muted)',
                fontSize: '13px'
              }}>
                <div style={{ fontSize: '24px', marginBottom: '8px' }}>📝</div>
                <div>No student submissions yet.</div>
                <div style={{ fontSize: '11.5px', marginTop: '4px' }}>
                  When students run or submit solutions, they will appear here in real time.
                </div>
              </div>
            )}

            {loading && recentSubmissions.length === 0 && (
              <div style={{ padding: '30px', textAlign: 'center', color: 'var(--color-muted)', fontSize: '13px' }}>
                Loading recent submissions...
              </div>
            )}
          </div>
        </div>

        {/* Right: Student Performance Preview */}
        <div className="tch-card">
          <div className="tch-card-header">
            <h2 className="tch-card-title">
              <span>🏆 Top Performers</span>
            </h2>
            <button
              className="tch-btn tch-btn-ghost"
              onClick={() => navigate('/teacher/students')}
              style={{ fontSize: '12px', padding: '6px 12px' }}
            >
              View Students →
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {topPerformers.map((std) => (
              <div
                key={std.id}
                onClick={() => navigate('/teacher/students')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '10px 12px',
                  borderRadius: '8px',
                  background: 'var(--cc-surface)',
                  border: '1px solid var(--color-border)',
                  cursor: 'pointer',
                  transition: 'background 0.15s',
                }}
              >
                <div style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  background: std.avatarColor + '20',
                  color: std.avatarColor,
                  fontWeight: 700,
                  fontSize: '12px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  border: `1px solid ${std.avatarColor}40`,
                }}>
                  {std.name.substring(0, 2).toUpperCase()}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 600, fontSize: '13px', color: 'var(--cc-foreground)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {std.name}
                  </div>
                  <div style={{ fontSize: '11px', color: 'var(--color-muted)' }}>
                    {std.department} · {std.problemsSolved} Solved
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', fontWeight: 600, color: 'var(--color-accent2)' }}>
                    {std.contestRating}
                  </div>
                  <div style={{ fontSize: '10px', color: 'var(--color-muted)' }}>Rating</div>
                </div>
              </div>
            ))}

            {!loading && topPerformers.length === 0 && (
              <div style={{
                padding: '30px 16px',
                textAlign: 'center',
                color: 'var(--color-muted)',
                fontSize: '13px'
              }}>
                <div style={{ fontSize: '24px', marginBottom: '8px' }}>👨‍🎓</div>
                <div>No students registered yet.</div>
                <div style={{ fontSize: '11.5px', marginTop: '4px' }}>
                  As students sign up and solve problems, their ratings will appear here.
                </div>
              </div>
            )}

            {loading && topPerformers.length === 0 && (
              <div style={{ padding: '24px', textAlign: 'center', color: 'var(--color-muted)', fontSize: '13px' }}>
                Loading top performers...
              </div>
            )}
          </div>
        </div>
      </div>
    </TeacherLayout>
  )
}
