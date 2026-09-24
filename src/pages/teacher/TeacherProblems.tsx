import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { TeacherLayout } from '../../components/teacher/TeacherLayout'
import { initialProblems, TeacherProblem } from '../../data/teacherMockData'

export function TeacherProblems() {
  const navigate = useNavigate()
  const [problems, setProblems] = useState<TeacherProblem[]>(initialProblems)
  const [search, setSearch] = useState('')
  const [diffFilter, setDiffFilter] = useState('All')
  const [problemToDelete, setProblemToDelete] = useState<TeacherProblem | null>(null)
  const [viewProblemModal, setViewProblemModal] = useState<TeacherProblem | null>(null)
  const [toast, setToast] = useState('')

  const filtered = problems.filter((p) => {
    const matchesSearch = p.title.toLowerCase().includes(search.toLowerCase()) || p.topic.toLowerCase().includes(search.toLowerCase())
    const matchesDiff = diffFilter === 'All' || p.difficulty === diffFilter
    return matchesSearch && matchesDiff
  })

  const confirmDelete = () => {
    if (!problemToDelete) return
    setProblems(problems.filter((p) => p.id !== problemToDelete.id))
    setToast(`Problem "${problemToDelete.title}" deleted successfully.`)
    setProblemToDelete(null)
    setTimeout(() => setToast(''), 3000)
  }

  return (
    <TeacherLayout title="Problem Management">
      {/* Toast Notification */}
      {toast && (
        <div className="tch-toast-container">
          <div className="tch-toast">
            <span>🗑️ {toast}</span>
          </div>
        </div>
      )}

      <div className="tch-card">
        {/* Controls */}
        <div className="tch-card-header">
          <h2 className="tch-card-title">💻 All Problems ({filtered.length})</h2>
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            <div className="tch-search-box" style={{ width: '220px' }}>
              <span>🔍</span>
              <input
                type="text"
                placeholder="Search problem title or topic..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <select
              className="tch-select"
              style={{ width: '150px' }}
              value={diffFilter}
              onChange={(e) => setDiffFilter(e.target.value)}
            >
              <option value="All">All Difficulties</option>
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Hard</option>
            </select>
            <button
              className="tch-btn tch-btn-primary"
              onClick={() => navigate('/teacher/problems/create')}
            >
              <span>+ Create Problem</span>
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="tch-table-wrapper">
          <table className="tch-table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Difficulty</th>
                <th>Topic</th>
                <th>Test Cases</th>
                <th>Submissions</th>
                <th>Acceptance Rate</th>
                <th>Created At</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((prob) => (
                <tr key={prob.id}>
                  <td style={{ fontWeight: 600, color: '#f8fafc' }}>{prob.title}</td>
                  <td>
                    <span className={`tch-badge tch-badge-${prob.difficulty.toLowerCase()}`}>
                      ● {prob.difficulty}
                    </span>
                  </td>
                  <td>
                    <span className="tch-badge tch-badge-public">{prob.topic}</span>
                  </td>
                  <td style={{ fontFamily: 'var(--font-mono)' }}>🧪 {prob.testCasesCount}</td>
                  <td style={{ fontFamily: 'var(--font-mono)' }}>{prob.submissionsCount}</td>
                  <td style={{ color: 'var(--color-green)', fontWeight: 600 }}>{prob.acceptanceRate}</td>
                  <td style={{ fontSize: '12px', color: 'var(--color-muted)' }}>{prob.createdAt}</td>
                  <td>
                    <div style={{ display: 'flex', gap: '6px' }}>
                      <button
                        className="tch-btn tch-btn-ghost"
                        style={{ fontSize: '11px', padding: '4px 8px' }}
                        onClick={() => setViewProblemModal(prob)}
                      >
                        View
                      </button>
                      <button
                        className="tch-btn tch-btn-ghost"
                        style={{ fontSize: '11px', padding: '4px 8px' }}
                        onClick={() => navigate('/teacher/problems/create', { state: { problem: prob } })}
                      >
                        Edit
                      </button>
                      <button
                        className="tch-btn tch-btn-danger"
                        style={{ fontSize: '11px', padding: '4px 8px' }}
                        onClick={() => setProblemToDelete(prob)}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* View Problem Modal */}
      {viewProblemModal && (
        <div className="tch-modal-overlay" onClick={() => setViewProblemModal(null)}>
          <div className="tch-modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '650px' }}>
            <div className="tch-modal-header">
              <div>
                <h3 className="tch-modal-title">{viewProblemModal.title}</h3>
                <span className={`tch-badge tch-badge-${viewProblemModal.difficulty.toLowerCase()}`} style={{ marginTop: '4px' }}>
                  {viewProblemModal.difficulty} · {viewProblemModal.topic}
                </span>
              </div>
              <button onClick={() => setViewProblemModal(null)} style={{ background: 'transparent', border: 'none', color: 'var(--color-muted)', fontSize: '18px', cursor: 'pointer' }}>✕</button>
            </div>
            <div className="tch-modal-body">
              <div>
                <h4 style={{ fontSize: '13px', color: '#f8fafc', marginBottom: '6px' }}>Description</h4>
                <p style={{ fontSize: '13px', color: 'var(--color-muted)', lineHeight: 1.6 }}>{viewProblemModal.description}</p>
              </div>
              <div>
                <h4 style={{ fontSize: '13px', color: '#f8fafc', marginBottom: '6px' }}>Constraints</h4>
                <pre style={{ background: 'var(--color-bg)', padding: '10px', borderRadius: '6px', fontSize: '12px', fontFamily: 'var(--font-mono)', border: '1px solid var(--color-border)', margin: 0 }}>{viewProblemModal.constraints}</pre>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <h4 style={{ fontSize: '12px', color: '#f8fafc', marginBottom: '4px' }}>Example Input</h4>
                  <pre style={{ background: 'var(--color-bg)', padding: '8px', borderRadius: '6px', fontSize: '12px', fontFamily: 'var(--font-mono)', border: '1px solid var(--color-border)', margin: 0 }}>{viewProblemModal.exampleInput}</pre>
                </div>
                <div>
                  <h4 style={{ fontSize: '12px', color: '#f8fafc', marginBottom: '4px' }}>Example Output</h4>
                  <pre style={{ background: 'var(--color-bg)', padding: '8px', borderRadius: '6px', fontSize: '12px', fontFamily: 'var(--font-mono)', border: '1px solid var(--color-border)', margin: 0 }}>{viewProblemModal.exampleOutput}</pre>
                </div>
              </div>
            </div>
            <div className="tch-modal-footer">
              <button className="tch-btn tch-btn-ghost" onClick={() => setViewProblemModal(null)}>Close</button>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Modal for Delete */}
      {problemToDelete && (
        <div className="tch-modal-overlay" onClick={() => setProblemToDelete(null)}>
          <div className="tch-modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '420px' }}>
            <div className="tch-modal-header">
              <h3 className="tch-modal-title" style={{ color: '#ef4444' }}>⚠️ Delete Problem</h3>
              <button onClick={() => setProblemToDelete(null)} style={{ background: 'transparent', border: 'none', color: 'var(--color-muted)', fontSize: '18px', cursor: 'pointer' }}>✕</button>
            </div>
            <div className="tch-modal-body">
              <p style={{ fontSize: '14px', color: '#f8fafc', margin: 0 }}>
                Are you sure you want to delete this problem?
              </p>
              <p style={{ fontSize: '12px', color: 'var(--color-muted)', marginTop: '8px', margin: 0 }}>
                <strong>"{problemToDelete.title}"</strong> and all its associated test cases will be deleted from local state.
              </p>
            </div>
            <div className="tch-modal-footer">
              <button className="tch-btn tch-btn-ghost" onClick={() => setProblemToDelete(null)}>Cancel</button>
              <button className="tch-btn tch-btn-danger" onClick={confirmDelete}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </TeacherLayout>
  )
}
