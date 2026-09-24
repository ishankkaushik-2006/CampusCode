import { useState } from 'react'
import { TeacherLayout } from '../../components/teacher/TeacherLayout'
import { initialStudents, StudentItem } from '../../data/teacherMockData'

export function TeacherStudents() {
  const [students, setStudents] = useState<StudentItem[]>(initialStudents)
  const [search, setSearch] = useState('')
  const [deptFilter, setDeptFilter] = useState('All')
  const [selectedStudent, setSelectedStudent] = useState<StudentItem | null>(null)

  const filteredStudents = students.filter((s) => {
    const matchesSearch = s.name.toLowerCase().includes(search.toLowerCase()) || s.email.toLowerCase().includes(search.toLowerCase())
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
            <div className="tch-search-box" style={{ width: '220px' }}>
              <span>🔍</span>
              <input
                type="text"
                placeholder="Search student name or email..."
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
              <option value="CSE">CSE</option>
              <option value="IT">IT</option>
              <option value="ECE">ECE</option>
              <option value="AI & DS">AI & DS</option>
            </select>
          </div>
        </div>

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
                        <div style={{ fontWeight: 600, color: '#f8fafc' }}>{std.name}</div>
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
                  <p style={{ fontSize: '12px', color: 'var(--color-muted)', margin: 0 }}>{selectedStudent.email} · {selectedStudent.department}</p>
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
                  <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.2rem', color: 'var(--color-accent)' }}>{selectedStudent.problemsSolved}</div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '11px', color: 'var(--color-muted)' }}>Submissions</div>
                  <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.2rem', color: '#f8fafc' }}>{selectedStudent.totalSubmissions}</div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '11px', color: 'var(--color-muted)' }}>Accuracy</div>
                  <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.2rem', color: 'var(--color-green)' }}>{selectedStudent.accuracyRate}</div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '11px', color: 'var(--color-muted)' }}>Contest Rating</div>
                  <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.2rem', color: 'var(--color-accent2)' }}>{selectedStudent.contestRating}</div>
                </div>
              </div>

              {/* Performance Details */}
              <div>
                <h4 style={{ fontSize: '13px', fontWeight: 600, color: '#f8fafc', marginBottom: '8px' }}>Recent Student Submissions</h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12.5px', padding: '8px 12px', background: 'rgba(255,255,255,0.02)', borderRadius: '6px', border: '1px solid var(--color-border)' }}>
                    <span>Two Sum (C++)</span>
                    <span style={{ color: 'var(--color-green)', fontWeight: 600 }}>✓ Accepted</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12.5px', padding: '8px 12px', background: 'rgba(255,255,255,0.02)', borderRadius: '6px', border: '1px solid var(--color-border)' }}>
                    <span>Container With Most Water (Python)</span>
                    <span style={{ color: 'var(--color-orange)', fontWeight: 600 }}>⏱ TLE</span>
                  </div>
                </div>
              </div>

              <div>
                <h4 style={{ fontSize: '13px', fontWeight: 600, color: '#f8fafc', marginBottom: '8px' }}>Contest Participation</h4>
                <div style={{ fontSize: '12px', color: 'var(--color-muted)', background: 'rgba(255,255,255,0.02)', padding: '10px 12px', borderRadius: '6px', border: '1px solid var(--color-border)' }}>
                  🏆 Participated in 6 contests (Best Rank: #3 in Weekly Contest #41)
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
