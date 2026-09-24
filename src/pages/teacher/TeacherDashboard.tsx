import { useNavigate } from 'react-router-dom'
import { TeacherLayout } from '../../components/teacher/TeacherLayout'
import {
  initialTeacherStats,
  initialSubmissions,
  initialStudents,
} from '../../data/teacherMockData'

export function TeacherDashboard() {
  const navigate = useNavigate()

  return (
    <TeacherLayout title="Teacher Overview">
      {/* 6 Statistic Cards */}
      <div className="tch-stats-grid">
        <div className="tch-stat-card">
          <div className="tch-stat-header">
            <span className="tch-stat-label">Total Students</span>
            <span className="tch-stat-icon">👨‍🎓</span>
          </div>
          <div className="tch-stat-value">{initialTeacherStats.totalStudents}</div>
          <span style={{ fontSize: '11px', color: 'var(--color-green)' }}>+12 enrolled this month</span>
        </div>

        <div className="tch-stat-card">
          <div className="tch-stat-header">
            <span className="tch-stat-label">Active Students</span>
            <span className="tch-stat-icon">🔥</span>
          </div>
          <div className="tch-stat-value">{initialTeacherStats.activeStudents}</div>
          <span style={{ fontSize: '11px', color: 'var(--color-muted)' }}>75% active in 7 days</span>
        </div>

        <div className="tch-stat-card">
          <div className="tch-stat-header">
            <span className="tch-stat-label">Problems Created</span>
            <span className="tch-stat-icon">💻</span>
          </div>
          <div className="tch-stat-value">{initialTeacherStats.problemsCreated}</div>
          <span style={{ fontSize: '11px', color: 'var(--color-accent2)' }}>Across 5 DSA topics</span>
        </div>

        <div className="tch-stat-card">
          <div className="tch-stat-header">
            <span className="tch-stat-label">Total Submissions</span>
            <span className="tch-stat-icon">📝</span>
          </div>
          <div className="tch-stat-value">{initialTeacherStats.totalSubmissions.toLocaleString()}</div>
          <span style={{ fontSize: '11px', color: 'var(--color-accent)' }}>+342 this week</span>
        </div>

        <div className="tch-stat-card">
          <div className="tch-stat-header">
            <span className="tch-stat-label">Active Contests</span>
            <span className="tch-stat-icon">🏆</span>
          </div>
          <div className="tch-stat-value">{initialTeacherStats.activeContests}</div>
          <span style={{ fontSize: '11px', color: 'var(--color-orange)' }}>1 Live · 1 Upcoming</span>
        </div>

        <div className="tch-stat-card">
          <div className="tch-stat-header">
            <span className="tch-stat-label">Acceptance Rate</span>
            <span className="tch-stat-icon">🎯</span>
          </div>
          <div className="tch-stat-value">{initialTeacherStats.overallAcceptanceRate}</div>
          <span style={{ fontSize: '11px', color: 'var(--color-green)' }}>Average student accuracy</span>
        </div>
      </div>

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
                {initialSubmissions.map((sub) => (
                  <tr key={sub.id}>
                    <td>
                      <div style={{ fontWeight: 600, color: '#f8fafc' }}>{sub.studentName}</div>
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
            {initialStudents.slice(0, 5).map((std) => (
              <div
                key={std.id}
                onClick={() => navigate('/teacher/students')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '10px 12px',
                  borderRadius: '8px',
                  background: 'rgba(255,255,255,0.02)',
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
                  <div style={{ fontWeight: 600, fontSize: '13px', color: '#f8fafc', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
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
          </div>
        </div>
      </div>
    </TeacherLayout>
  )
}
