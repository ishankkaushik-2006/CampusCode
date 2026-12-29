import { useState, useEffect, useCallback } from 'react'
import { TeacherLayout } from '../../components/teacher/TeacherLayout'
import { api } from '../../services/api'

export interface TeacherSubmissionItem {
  id: string
  studentName: string
  studentEmail: string
  studentUsername?: string
  problemTitle: string
  problemSlug?: string
  problemDifficulty?: string
  language: string
  code?: string
  status: string
  statusCode?: string
  testCasesPassed: string
  executionTime: string
  memory: string
  submittedAt: string
  createdAt?: string
}

export function TeacherSubmissions() {
  const [submissions, setSubmissions] = useState<TeacherSubmissionItem[]>([])
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [selectedSubmission, setSelectedSubmission] = useState<TeacherSubmissionItem | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const loadSubmissions = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await api.getTeacherSubmissions({
        status: statusFilter !== 'All' ? statusFilter : undefined,
        search: search.trim() || undefined,
        limit: 100,
      })

      if (res.success && Array.isArray(res.data?.submissions)) {
        setSubmissions(res.data.submissions)
      } else {
        setError(res.message || 'Failed to load submissions.')
      }
    } catch {
      setError('Network error while retrieving student submissions.')
    } finally {
      setLoading(false)
    }
  }, [statusFilter, search])

  useEffect(() => {
    const timer = setTimeout(() => {
      loadSubmissions()
    }, 250)
    return () => clearTimeout(timer)
  }, [loadSubmissions])

  return (
    <TeacherLayout title="Submission Monitoring">
      <div className="tch-card">
        {/* Header Controls */}
        <div className="tch-card-header">
          <h2 className="tch-card-title">📝 Student Submissions ({submissions.length})</h2>
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            <div className="tch-search-box" style={{ width: '240px' }}>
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
              <option value="Runtime Error">Runtime Error</option>
            </select>
          </div>
        </div>

        {/* Error State */}
        {error && (
          <div
            style={{
              background: 'rgba(239, 68, 68, 0.12)',
              border: '1px solid rgba(239, 68, 68, 0.3)',
              color: 'var(--color-red)',
              padding: '12px 16px',
              borderRadius: '8px',
              fontSize: '13px',
              marginBottom: '16px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <span>{error}</span>
            <button
              onClick={loadSubmissions}
              className="tch-btn tch-btn-secondary"
              style={{ fontSize: '11px', padding: '4px 10px' }}
            >
              Retry
            </button>
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div style={{ textAlign: 'center', padding: '48px 16px', color: 'var(--color-muted)' }}>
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
            <p style={{ fontSize: '14px', margin: 0 }}>Loading student submissions from database...</p>
          </div>
        )}

        {/* Table & Empty States */}
        {!loading && !error && submissions.length === 0 && (
          <div
            style={{
              textAlign: 'center',
              padding: '60px 24px',
              background: 'rgba(255, 255, 255, 0.02)',
              borderRadius: '12px',
              border: '1px dashed var(--color-border)',
              margin: '12px 0',
            }}
          >
            <div style={{ fontSize: '42px', marginBottom: '14px' }}>📥</div>
            <h3 style={{ fontSize: '18px', fontWeight: 600, color: 'var(--cc-foreground)', marginBottom: '8px' }}>
              {search || statusFilter !== 'All' ? 'No matching submissions found' : 'No student submissions yet'}
            </h3>
            <p style={{ fontSize: '13px', color: 'var(--color-muted)', maxWidth: '440px', margin: '0 auto' }}>
              {search || statusFilter !== 'All'
                ? `No submissions match "${search || statusFilter}". Try adjusting your search query or filter.`
                : 'When students submit answers to published coding problems, their live execution metrics and code will appear here.'}
            </p>
          </div>
        )}

        {!loading && submissions.length > 0 && (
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
                {submissions.map((sub) => (
                  <tr key={sub.id}>
                    <td>
                      <div style={{ fontWeight: 600, color: 'var(--cc-foreground)' }}>{sub.studentName}</div>
                      <div style={{ fontSize: '11px', color: 'var(--color-muted)' }}>{sub.studentEmail}</div>
                    </td>
                    <td style={{ fontWeight: 500 }}>{sub.problemTitle}</td>
                    <td style={{ fontFamily: 'var(--font-mono)', fontSize: '12px' }}>{sub.language}</td>
                    <td>
                      <span
                        className={`tch-status-${
                          sub.status === 'Accepted'
                            ? 'accepted'
                            : sub.status === 'Wrong Answer'
                            ? 'wa'
                            : sub.status === 'Time Limit Exceeded'
                            ? 'tle'
                            : 'ce'
                        }`}
                        style={{ fontWeight: 600 }}
                      >
                        {sub.status === 'Accepted'
                          ? '✓ Accepted'
                          : sub.status === 'Wrong Answer'
                          ? '✗ Wrong Answer'
                          : sub.status === 'Time Limit Exceeded'
                          ? '⏱ TLE'
                          : '⚠️ CE'}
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
        )}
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
              <button
                onClick={() => setSelectedSubmission(null)}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: 'var(--color-muted)',
                  fontSize: '18px',
                  cursor: 'pointer',
                }}
              >
                ✕
              </button>
            </div>
            <div className="tch-modal-body">
              <div
                style={{
                  display: 'flex',
                  gap: '12px',
                  alignItems: 'center',
                  background: 'var(--color-bg)',
                  padding: '10px 14px',
                  borderRadius: '6px',
                  border: '1px solid var(--color-border)',
                }}
              >
                <span
                  className={`tch-status-${
                    selectedSubmission.status === 'Accepted'
                      ? 'accepted'
                      : selectedSubmission.status === 'Wrong Answer'
                      ? 'wa'
                      : selectedSubmission.status === 'Time Limit Exceeded'
                      ? 'tle'
                      : 'ce'
                  }`}
                  style={{ fontWeight: 700 }}
                >
                  {selectedSubmission.status}
                </span>
                <span style={{ fontSize: '12px', color: 'var(--color-muted)' }}>|</span>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--cc-foreground)' }}>
                  {selectedSubmission.language}
                </span>
                <span style={{ fontSize: '12px', color: 'var(--color-muted)' }}>|</span>
                <span style={{ fontSize: '12px', color: 'var(--color-muted)' }}>
                  Passed: {selectedSubmission.testCasesPassed}
                </span>
                <span style={{ fontSize: '12px', color: 'var(--color-muted)', marginLeft: 'auto' }}>
                  Runtime: {selectedSubmission.executionTime}
                </span>
              </div>

              <div>
                <h4 style={{ fontSize: '12px', color: 'var(--color-muted)', marginBottom: '6px' }}>
                  Submitted Source Code
                </h4>
                <pre
                  style={{
                    background: 'var(--cc-editor)',
                    border: '1px solid var(--cc-editor-line)',
                    borderRadius: '4px',
                    padding: '16px',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '13px',
                    color: 'var(--cc-editor-fg)',
                    lineHeight: '1.6',
                    overflowX: 'auto',
                    maxHeight: '320px',
                    whiteSpace: 'pre-wrap',
                    wordBreak: 'break-all',
                  }}
                >
                  {selectedSubmission.code || '// No source code recorded for this submission'}
                </pre>
              </div>
            </div>
            <div className="tch-modal-footer">
              <button className="tch-btn tch-btn-ghost" onClick={() => setSelectedSubmission(null)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </TeacherLayout>
  )
}
