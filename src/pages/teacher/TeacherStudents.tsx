import { useState, useEffect } from 'react'
import { TeacherLayout } from '../../components/teacher/TeacherLayout'
import { api } from '../../services/api'

export interface RealStudentItem {
  id: string
  name: string
  email: string
  username?: string
  department: string
  college?: string
  problemsSolved: number
  totalSubmissions: number
  accuracyRate: string
  contestRating: number
  lastActive: string
  joinedDate: string
  avatarColor: string
}

export function TeacherStudents() {
  const [students, setStudents] = useState<RealStudentItem[]>([])
  const [search, setSearch] = useState('')
  const [deptFilter, setDeptFilter] = useState('All')
  const [selectedStudent, setSelectedStudent] = useState<RealStudentItem | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const loadStudents = async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await api.getTeacherStudents()
      if (res.success && Array.isArray(res.data?.students)) {
        setStudents(res.data.students)
      } else {
        setError(res.message || 'Failed to load students.')
      }
    } catch {
      setError('Network error while fetching student roster.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadStudents()
  }, [])

  const filteredStudents = students.filter((s) => {
    const q = search.toLowerCase()
    const matchesSearch =
      s.name.toLowerCase().includes(q) ||
      s.email.toLowerCase().includes(q) ||
      (s.username && s.username.toLowerCase().includes(q))
    const matchesDept = deptFilter === 'All' || s.department === deptFilter
    return matchesSearch && matchesDept
  })

  return (
    <TeacherLayout title="Student Performance & Roster">
      <div className="tch-card">
        {/* Controls */}
        <div className="tch-card-header">
          <h2 className="tch-card-title">👨‍🎓 Student Management ({filteredStudents.length})</h2>
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            <div className="tch-search-box" style={{ width: '240px' }}>
              <span>🔍</span>
              <input
                type="text"
                placeholder="Search student name, email..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <select
              className="tch-select"
              style={{ width: '160px' }}
              value={deptFilter}
              onChange={(e) => setDeptFilter(e.target.value)}
            >
              <option value="All">All Departments</option>
              <option value="Computer Science">Computer Science</option>
              <option value="CSE">CSE</option>
              <option value="IT">IT</option>
              <option value="ECE">ECE</option>
              <option value="AI & DS">AI & DS</option>
            </select>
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
            marginBottom: '16px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}>
            <span>⚠️ {error}</span>
            <button
              onClick={loadStudents}
              className="tch-btn tch-btn-ghost"
              style={{ padding: '4px 8px', fontSize: '12px' }}
            >
              Retry
            </button>
          </div>
        )}

        {/* Table */}
        <div className="tch-table-wrapper">
          <table className="tch-table">
            <thead>
              <tr>
                <th>Student</th>
                <th>Department</th>
                <th>Problems Solved</th>
                <th>Submissions</th>
                <th>Acceptance Rate</th>
                <th>Contest Rating</th>
                <th>Last Active</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredStudents.map((std) => (
                <tr key={std.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <div style={{
                        width: '32px', height: '32px', borderRadius: '50%',
                        background: std.avatarColor + '20', color: std.avatarColor,
                        fontWeight: 700, fontSize: '12px',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        border: `1px solid ${std.avatarColor}40`,
                      }}>
                        {std.name.substring(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <div style={{ fontWeight: 600, color: 'var(--cc-foreground)' }}>{std.name}</div>
                        <div style={{ fontSize: '11px', color: 'var(--color-muted)' }}>{std.email}</div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span className="tch-badge tch-badge-public">{std.department}</span>
                  </td>
                  <td style={{ fontFamily: 'var(--font-mono)', fontWeight: 600 }}>{std.problemsSolved}</td>
                  <td style={{ fontFamily: 'var(--font-mono)' }}>{std.totalSubmissions}</td>
                  <td style={{ color: 'var(--color-green)', fontWeight: 600 }}>{std.accuracyRate}</td>
                  <td style={{ fontFamily: 'var(--font-mono)', color: 'var(--color-accent2)', fontWeight: 700 }}>{std.contestRating}</td>
                  <td style={{ fontSize: '12px', color: 'var(--color-muted)' }}>{std.lastActive}</td>
                  <td>
                    <button
                      className="tch-btn tch-btn-ghost"
                      style={{ fontSize: '11.5px', padding: '4px 10px' }}
                      onClick={() => setSelectedStudent(std)}
                    >
                      View Details ➔
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {loading && students.length === 0 && (
            <div style={{ padding: '40px', textAlign: 'center', color: 'var(--color-muted)', fontSize: '13px' }}>
              Loading registered students...
            </div>
          )}

          {!loading && filteredStudents.length === 0 && (
            <div style={{ padding: '50px 20px', textAlign: 'center', color: 'var(--color-muted)', fontSize: '13px' }}>
              <div style={{ fontSize: '32px', marginBottom: '8px' }}>👨‍🎓</div>
              {search || deptFilter !== 'All' ? (
                <div>No students match your filter criteria.</div>
              ) : (
                <>
                  <div style={{ fontWeight: 600, color: 'var(--cc-foreground)', fontSize: '14px' }}>No students registered yet</div>
                  <div style={{ fontSize: '12px', marginTop: '4px' }}>
                    When students register an account on CampusCode, their profiles and performance metrics will automatically appear here.
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Student Details Modal */}
      {selectedStudent && (
        <div className="tch-modal-overlay" onClick={() => setSelectedStudent(null)}>
          <div className="tch-modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '600px' }}>
            <div className="tch-modal-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{
                  width: '40px', height: '40px', borderRadius: '50%',
                  background: selectedStudent.avatarColor + '20', color: selectedStudent.avatarColor,
                  fontWeight: 800, fontSize: '16px',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  border: `1px solid ${selectedStudent.avatarColor}40`,
                }}>
                  {selectedStudent.name.substring(0, 2).toUpperCase()}
                </div>
                <div>
                  <h3 className="tch-modal-title">{selectedStudent.name}</h3>
                  <p style={{ fontSize: '12px', color: 'var(--color-muted)', margin: 0 }}>
                    {selectedStudent.email} · {selectedStudent.department}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedStudent(null)}
                style={{ background: 'transparent', border: 'none', color: 'var(--color-muted)', fontSize: '18px', cursor: 'pointer' }}
              >
                ✕
              </button>
            </div>

            <div className="tch-modal-body">
              {/* Stat Summary */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px', background: 'var(--color-bg)', padding: '12px', borderRadius: '8px', border: '1px solid var(--color-border)' }}>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '11px', color: 'var(--color-muted)' }}>Problems Solved</div>
                  <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.2rem', color: 'var(--color-accent)' }}>
                    {selectedStudent.problemsSolved}
                  </div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '11px', color: 'var(--color-muted)' }}>Submissions</div>
                  <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.2rem', color: 'var(--cc-foreground)' }}>
                    {selectedStudent.totalSubmissions}
                  </div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '11px', color: 'var(--color-muted)' }}>Accuracy</div>
                  <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.2rem', color: 'var(--color-green)' }}>
                    {selectedStudent.accuracyRate}
                  </div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '11px', color: 'var(--color-muted)' }}>Contest Rating</div>
                  <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.2rem', color: 'var(--color-accent2)' }}>
                    {selectedStudent.contestRating}
                  </div>
                </div>
              </div>

              {/* Account Details */}
              <div style={{ background: 'var(--cc-surface)', padding: '14px', borderRadius: '8px', border: '1px solid var(--color-border)' }}>
                <h4 style={{ fontSize: '13px', fontWeight: 600, color: 'var(--cc-foreground)', margin: '0 0 10px' }}>Student Profile Information</h4>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', fontSize: '12px' }}>
                  <div>
                    <span style={{ color: 'var(--color-muted)' }}>Account ID: </span>
                    <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--cc-muted-foreground)' }}>{selectedStudent.id.substring(0, 13)}...</span>
                  </div>
                  <div>
                    <span style={{ color: 'var(--color-muted)' }}>Username: </span>
                    <span style={{ color: 'var(--cc-foreground)' }}>@{selectedStudent.username || 'student'}</span>
                  </div>
                  <div>
                    <span style={{ color: 'var(--color-muted)' }}>Joined: </span>
                    <span style={{ color: 'var(--cc-foreground)' }}>{selectedStudent.joinedDate}</span>
                  </div>
                  <div>
                    <span style={{ color: 'var(--color-muted)' }}>Last Activity: </span>
                    <span style={{ color: 'var(--cc-foreground)' }}>{selectedStudent.lastActive}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="tch-modal-footer">
              <button className="tch-btn tch-btn-ghost" onClick={() => setSelectedStudent(null)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </TeacherLayout>
  )
}
