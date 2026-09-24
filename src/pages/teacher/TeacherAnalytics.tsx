import { TeacherLayout } from '../../components/teacher/TeacherLayout'
import { initialAnalytics, initialTeacherStats } from '../../data/teacherMockData'

export function TeacherAnalytics() {
  return (
    <TeacherLayout title="Educational Analytics & Insights">
      {/* Overview Stat Cards */}
      <div className="tch-stats-grid">
        <div className="tch-stat-card">
          <span className="tch-stat-label">Active Enrolled Students</span>
          <div className="tch-stat-value">{initialTeacherStats.totalStudents}</div>
          <span style={{ fontSize: '11px', color: 'var(--color-green)' }}>across 4 departments</span>
        </div>
        <div className="tch-stat-card">
          <span className="tch-stat-label">Avg Submissions / Student</span>
          <div className="tch-stat-value">15.5</div>
          <span style={{ fontSize: '11px', color: 'var(--color-accent2)' }}>Healthy practice rate</span>
        </div>
        <div className="tch-stat-card">
          <span className="tch-stat-label">Overall Acceptance</span>
          <div className="tch-stat-value">{initialTeacherStats.overallAcceptanceRate}</div>
          <span style={{ fontSize: '11px', color: 'var(--color-green)' }}>+4.2% vs last month</span>
        </div>
        <div className="tch-stat-card">
          <span className="tch-stat-label">Hardest Problem</span>
          <div className="tch-stat-value" style={{ fontSize: '1.2rem', color: 'var(--color-pink)' }}>Word Break II</div>
          <span style={{ fontSize: '11px', color: 'var(--color-muted)' }}>38.2% acceptance rate</span>
        </div>
      </div>

      {/* Visual Analytics Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
        {/* Monthly Activity Bar Chart Simulation */}
        <div className="tch-card">
          <h2 className="tch-card-title">📈 Monthly Submission Trend</h2>
          <p style={{ fontSize: '12px', color: 'var(--color-muted)', margin: 0 }}>Total submissions processed per month across all courses.</p>
          
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: '16px', height: '180px', paddingTop: '20px', borderBottom: '1px solid var(--color-border)' }}>
            {initialAnalytics.monthlySubmissions.map((item) => {
              const heightPercent = (item.count / 4000) * 100
              return (
                <div key={item.month} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', height: '100%', justifyContent: 'flex-end' }}>
                  <div style={{ fontSize: '11px', color: 'var(--color-accent2)', fontFamily: 'var(--font-mono)' }}>{item.count}</div>
                  <div style={{
                    width: '100%',
                    height: `${heightPercent}%`,
                    background: 'linear-gradient(180deg, var(--color-accent2), rgba(167,139,250,0.2))',
                    borderRadius: '6px 6px 0 0',
                    transition: 'height 0.5s ease',
                  }} />
                  <span style={{ fontSize: '12px', color: 'var(--color-muted)' }}>{item.month}</span>
                </div>
              )
            })}
          </div>
        </div>

        {/* Status Breakdown Bar Chart */}
        <div className="tch-card">
          <h2 className="tch-card-title">🎯 Submission Result Breakdown</h2>
          <p style={{ fontSize: '12px', color: 'var(--color-muted)', margin: 0 }}>Proportion of evaluation outcomes for student attempts.</p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginTop: '12px' }}>
            {initialAnalytics.statusBreakdown.map((s) => (
              <div key={s.status}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12.5px', marginBottom: '4px' }}>
                  <span style={{ color: '#f8fafc', fontWeight: 500 }}>{s.status}</span>
                  <span style={{ fontFamily: 'var(--font-mono)', color: s.color, fontWeight: 700 }}>{s.percentage}%</span>
                </div>
                <div style={{ width: '100%', height: '8px', background: 'var(--color-bg)', borderRadius: '4px', overflow: 'hidden' }}>
                  <div style={{ width: `${s.percentage}%`, height: '100%', background: s.color, borderRadius: '4px' }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Top Solved Problems Table */}
      <div className="tch-card">
        <h2 className="tch-card-title">🏆 Top Solved Problems by Students</h2>
        <div className="tch-table-wrapper">
          <table className="tch-table">
            <thead>
              <tr>
                <th>Problem Title</th>
                <th>Total Solved Count</th>
                <th>Student Acceptance Rate</th>
                <th>Engagement Level</th>
              </tr>
            </thead>
            <tbody>
              {initialAnalytics.topSolvedProblems.map((prob) => (
                <tr key={prob.title}>
                  <td style={{ fontWeight: 600, color: '#f8fafc' }}>{prob.title}</td>
                  <td style={{ fontFamily: 'var(--font-mono)', fontWeight: 600 }}>{prob.count} students</td>
                  <td style={{ color: 'var(--color-green)', fontWeight: 600 }}>{prob.rate}</td>
                  <td>
                    <span className="tch-badge tch-badge-public">🔥 High Engagement</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </TeacherLayout>
  )
}
