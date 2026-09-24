import { useState } from 'react'
import { TeacherLayout } from '../../components/teacher/TeacherLayout'
import { initialSubmissions, TeacherSubmission } from '../../data/teacherMockData'

export function TeacherSubmissions() {
  const [submissions] = useState<TeacherSubmission[]>(initialSubmissions)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [selectedSubmission, setSelectedSubmission] = useState<TeacherSubmission | null>(null)

  const filtered = submissions.filter((s) => {
    const matchesSearch =
      s.studentName.toLowerCase().includes(search.toLowerCase()) ||
      s.problemTitle.toLowerCase().includes(search.toLowerCase())
    const matchesStatus = statusFilter === 'All' || s.status === statusFilter
    return matchesSearch && matchesStatus
  })

  return (
    <TeacherLayout title="Submission Monitoring">
      <div className="tch-card">
        {/* Header Controls */}
        <div className="tch-card-header">
          <h2 className="tch-card-title">📝 Student Submissions ({filtered.length})</h2>
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            <div className="tch-search-box" style={{ width: '220px' }}>
              <span>🔍</span>
              <input
                type="text"
                placeholder="Search student or problem..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <select
              className="tch-select"
              style={{ width: '180px' }}
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="All">All Statuses</option>
              <option value="Accepted">Accepted</option>
              <option value="Wrong Answer">Wrong Answer</option>
              <option value="Time Limit Exceeded">Time Limit Exceeded</option>
              <option value="Compilation Error">Compilation Error</option>
            </select>
          </div>
        </div>

        {/* Table */}
        <div className="tch-table-wrapper">
          <table className="tch-table">
            <thead>
              <tr>
                <th>Student</th>
                <th>Problem</th>
                <th>Language</th>
                <th>Status</th>
                <th>Test Cases</th>
                <th>Time / Memory</th>
                <th>Submitted At</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((sub) => (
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
                  <td style={{ fontFamily: 'var(--font-mono)', fontSize: '12px' }}>{sub.testCasesPassed}</td>
                  <td style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--color-muted)' }}>
                    {sub.executionTime} · {sub.memory}
                  </td>
                  <td style={{ fontSize: '12px', color: 'var(--color-muted)' }}>{sub.submittedAt}</td>
                  <td>
                    <button
                      className="tch-btn tch-btn-ghost"
                      style={{ fontSize: '11px', padding: '4px 8px' }}
                      onClick={() => setSelectedSubmission(sub)}
                    >
                      View Code
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* View Code Modal */}
      {selectedSubmission && (
        <div className="tch-modal-overlay" onClick={() => setSelectedSubmission(null)}>
          <div className="tch-modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '650px' }}>
            <div className="tch-modal-header">
              <div>
                <h3 className="tch-modal-title">{selectedSubmission.problemTitle}</h3>
                <p style={{ fontSize: '12px', color: 'var(--color-muted)', margin: 0 }}>
                  Submitted by <strong>{selectedSubmission.studentName}</strong> ({selectedSubmission.studentEmail})
                </p>
              </div>
              <button onClick={() => setSelectedSubmission(null)} style={{ background: 'transparent', border: 'none', color: 'var(--color-muted)', fontSize: '18px', cursor: 'pointer' }}>✕</button>
            </div>
            <div className="tch-modal-body">
              <div style={{ display: 'flex', gap: '12px', alignItems: 'center', background: 'var(--color-bg)', padding: '10px 14px', borderRadius: '6px', border: '1px solid var(--color-border)' }}>
                <span className={`tch-status-${selectedSubmission.status === 'Accepted' ? 'accepted' : selectedSubmission.status === 'Wrong Answer' ? 'wa' : selectedSubmission.status === 'Time Limit Exceeded' ? 'tle' : 'ce'}`} style={{ fontWeight: 700 }}>
                  {selectedSubmission.status}
                </span>
                <span style={{ fontSize: '12px', color: 'var(--color-muted)' }}>|</span>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: '#f8fafc' }}>{selectedSubmission.language}</span>
                <span style={{ fontSize: '12px', color: 'var(--color-muted)' }}>|</span>
                <span style={{ fontSize: '12px', color: 'var(--color-muted)' }}>Passed: {selectedSubmission.testCasesPassed}</span>
                <span style={{ fontSize: '12px', color: 'var(--color-muted)', marginLeft: 'auto' }}>Runtime: {selectedSubmission.executionTime}</span>
              </div>

              <div>
                <h4 style={{ fontSize: '12px', color: 'var(--color-muted)', marginBottom: '6px' }}>Submitted Source Code</h4>
                <pre style={{
                  background: '#04060a',
                  border: '1px solid var(--color-border)',
                  borderRadius: '8px',
                  padding: '16px',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '13px',
                  color: '#22d3ee',
                  lineHeight: '1.6',
                  overflowX: 'auto',
                  maxHeight: '320px',
                }}>
                  {selectedSubmission.code}
                </pre>
              </div>
            </div>
            <div className="tch-modal-footer">
              <button className="tch-btn tch-btn-ghost" onClick={() => setSelectedSubmission(null)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </TeacherLayout>
  )
}
