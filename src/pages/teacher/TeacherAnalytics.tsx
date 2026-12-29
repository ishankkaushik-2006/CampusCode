import { useState, useEffect } from 'react'
import { TeacherLayout } from '../../components/teacher/TeacherLayout'
import { api } from '../../services/api'

interface StatusBreakdownItem {
  status: string
  count: number
  percentage: number
  color: string
}

interface MonthlySubmissionItem {
  month: string
  count: number
}

interface TopSolvedProblemItem {
  title: string
  count: number
  rate: string
  totalSubs?: number
  engagement: string
}

interface HardestProblemItem {
  title: string
  acceptanceRate: string
  difficulty: string
}

interface AnalyticsData {
  totalStudents: number
  totalSubmissions: number
  avgSubmissionsPerStudent: string
  overallAcceptanceRate: string
  hardestProblem: HardestProblemItem
  statusBreakdown: StatusBreakdownItem[]
  monthlySubmissions: MonthlySubmissionItem[]
  topSolvedProblems: TopSolvedProblemItem[]
}

export function TeacherAnalytics() {
  const [data, setData] = useState<AnalyticsData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const loadAnalytics = async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await api.getTeacherAnalytics()
      if (res.success && res.data) {
        setData(res.data)
      } else {
        setError(res.message || 'Failed to load educational analytics.')
      }
    } catch {
      setError('Network error while fetching analytics data.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadAnalytics()
  }, [])

  const maxMonthlyCount = data
    ? Math.max(...data.monthlySubmissions.map((m) => m.count), 1)
    : 1

  return (
    <TeacherLayout title="Educational Analytics & Insights">
      {/* Loading State */}
      {loading && (
        <div style={{ textAlign: 'center', padding: '64px 16px', color: 'var(--color-muted)' }}>
          <div
            style={{
              display: 'inline-block',
              width: '32px',
              height: '32px',
              border: '3px solid rgba(167, 139, 250, 0.2)',
              borderTopColor: 'var(--color-accent2)',
              borderRadius: '50%',
              animation: 'spin 1s linear infinite',
              marginBottom: '12px',
            }}
          />
          <p style={{ fontSize: '14px', margin: 0 }}>Computing analytics from database submissions...</p>
        </div>
      )}

      {/* Error State */}
      {error && !loading && (
        <div
          style={{
            background: 'rgba(239, 68, 68, 0.12)',
            border: '1px solid rgba(239, 68, 68, 0.3)',
            color: 'var(--color-red)',
            padding: '16px',
            borderRadius: '8px',
            fontSize: '13px',
            marginBottom: '20px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <span>{error}</span>
          <button
            onClick={loadAnalytics}
            className="tch-btn tch-btn-secondary"
            style={{ fontSize: '11px', padding: '4px 10px' }}
          >
            Retry
          </button>
        </div>
      )}

      {/* Content */}
      {!loading && !error && data && (
        <>
          {/* Overview Stat Cards */}
          <div className="tch-stats-grid">
            <div className="tch-stat-card">
              <span className="tch-stat-label">Active Enrolled Students</span>
              <div className="tch-stat-value">{data.totalStudents}</div>
              <span style={{ fontSize: '11px', color: 'var(--color-green)' }}>
                Registered student accounts
              </span>
            </div>
            <div className="tch-stat-card">
              <span className="tch-stat-label">Avg Submissions / Student</span>
              <div className="tch-stat-value">{data.avgSubmissionsPerStudent}</div>
              <span style={{ fontSize: '11px', color: 'var(--color-accent2)' }}>
                Practice attempts per student
              </span>
            </div>
            <div className="tch-stat-card">
              <span className="tch-stat-label">Overall Acceptance</span>
              <div className="tch-stat-value">{data.overallAcceptanceRate}</div>
              <span style={{ fontSize: '11px', color: 'var(--color-green)' }}>
                Across {data.totalSubmissions} evaluations
              </span>
            </div>
            <div className="tch-stat-card">
              <span className="tch-stat-label">Hardest Problem</span>
              <div
                className="tch-stat-value"
                style={{
                  fontSize: '1.2rem',
                  color: 'var(--color-pink)',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {data.hardestProblem.title}
              </div>
              <span style={{ fontSize: '11px', color: 'var(--color-muted)' }}>
                {data.hardestProblem.acceptanceRate} acceptance rate
              </span>
            </div>
          </div>

          {/* Visual Analytics Grid */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
              gap: '24px',
              marginBottom: '24px',
            }}
          >
            {/* Monthly Activity Bar Chart */}
            <div className="tch-card">
              <h2 className="tch-card-title">📈 Monthly Submission Trend</h2>
              <p style={{ fontSize: '12px', color: 'var(--color-muted)', margin: 0 }}>
                Total submissions processed per month in the database.
              </p>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'flex-end',
                  gap: '16px',
                  height: '180px',
                  paddingTop: '20px',
                  borderBottom: '1px solid var(--color-border)',
                }}
              >
                {data.monthlySubmissions.map((item) => {
                  const heightPercent =
                    item.count > 0 ? Math.max((item.count / maxMonthlyCount) * 100, 10) : 4
                  return (
                    <div
                      key={item.month}
                      style={{
                        flex: 1,
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: '8px',
                        height: '100%',
                        justifyContent: 'flex-end',
                      }}
                    >
                      <div
                        style={{
                          fontSize: '11px',
                          color: item.count > 0 ? 'var(--color-accent2)' : 'var(--color-muted)',
                          fontFamily: 'var(--font-mono)',
                        }}
                      >
                        {item.count}
                      </div>
                      <div
                        style={{
                          width: '100%',
                          height: `${heightPercent}%`,
                          background:
                            item.count > 0
                              ? 'var(--cc-signal)'
                              : 'rgba(255, 255, 255, 0.05)',
                          borderRadius: '6px 6px 0 0',
                          transition: 'height 0.5s ease',
                        }}
                      />
                      <span style={{ fontSize: '12px', color: 'var(--color-muted)' }}>{item.month}</span>
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Status Breakdown Bar Chart */}
            <div className="tch-card">
              <h2 className="tch-card-title">🎯 Submission Result Breakdown</h2>
              <p style={{ fontSize: '12px', color: 'var(--color-muted)', margin: 0 }}>
                Proportion of evaluation outcomes for student attempts.
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginTop: '16px' }}>
                {data.statusBreakdown.map((s) => (
                  <div key={s.status}>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        fontSize: '12.5px',
                        marginBottom: '4px',
                      }}
                    >
                      <span style={{ color: 'var(--cc-foreground)', fontWeight: 500 }}>
                        {s.status}{' '}
                        <span style={{ fontSize: '11px', color: 'var(--color-muted)' }}>({s.count})</span>
                      </span>
                      <span style={{ fontFamily: 'var(--font-mono)', color: s.color, fontWeight: 700 }}>
                        {s.percentage}%
                      </span>
                    </div>
                    <div
                      style={{
                        width: '100%',
                        height: '8px',
                        background: 'var(--color-bg)',
                        borderRadius: '4px',
                        overflow: 'hidden',
                      }}
                    >
                      <div
                        style={{
                          width: `${s.percentage}%`,
                          height: '100%',
                          background: s.color,
                          borderRadius: '4px',
                          transition: 'width 0.4s ease',
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Top Solved Problems Table */}
          <div className="tch-card">
            <h2 className="tch-card-title">🏆 Top Solved Problems by Students</h2>
            {data.topSolvedProblems.length === 0 ? (
              <div
                style={{
                  textAlign: 'center',
                  padding: '36px 16px',
                  color: 'var(--color-muted)',
                  fontSize: '13px',
                }}
              >
                No student solutions have been accepted yet.
              </div>
            ) : (
              <div className="tch-table-wrapper">
                <table className="tch-table">
                  <thead>
                    <tr>
                      <th>Problem Title</th>
                      <th>Students Solved</th>
                      <th>Student Acceptance Rate</th>
                      <th>Engagement Level</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.topSolvedProblems.map((prob) => (
                      <tr key={prob.title}>
                        <td style={{ fontWeight: 600, color: 'var(--cc-foreground)' }}>{prob.title}</td>
                        <td style={{ fontFamily: 'var(--font-mono)', fontWeight: 600 }}>
                          {prob.count} {prob.count === 1 ? 'student' : 'students'}
                        </td>
                        <td style={{ color: 'var(--color-green)', fontWeight: 600 }}>{prob.rate}</td>
                        <td>
                          <span
                            className={
                              prob.engagement.includes('High')
                                ? 'tch-badge tch-badge-public'
                                : 'tch-badge tch-badge-medium'
                            }
                          >
                            {prob.engagement}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </TeacherLayout>
  )
}
