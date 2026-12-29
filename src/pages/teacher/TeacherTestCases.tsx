import { useState, useEffect } from 'react'
import { TeacherLayout } from '../../components/teacher/TeacherLayout'
import { TeacherTestCase } from '../../data/teacherMockData'
import { api } from '../../services/api'

export function TeacherTestCases() {
  const [testCases, setTestCases] = useState<TeacherTestCase[]>([])
  const [problemsList, setProblemsList] = useState<{ id: string; title: string }[]>([])
  const [selectedProblemId, setSelectedProblemId] = useState<string>('All')
  const [testCaseToDelete, setTestCaseToDelete] = useState<TeacherTestCase | null>(null)
  const [showAddModal, setShowAddModal] = useState(false)
  const [toast, setToast] = useState('')

  // New Test Case state
  const [newProblemId, setNewProblemId] = useState('')
  const [newInput, setNewInput] = useState('')
  const [newOutput, setNewOutput] = useState('')
  const [newVisibility, setNewVisibility] = useState<'Public' | 'Hidden'>('Hidden')

  useEffect(() => {
    async function loadProblemsAndTestCases() {
      const resProbs = await api.getProblems({ limit: 50 })
      if (resProbs.success && resProbs.data?.problems && resProbs.data.problems.length > 0) {
        const fetchedProbs = resProbs.data.problems.map((p: any) => ({ id: p.id, title: p.title }))
        setProblemsList(fetchedProbs)
        if (fetchedProbs[0]) setNewProblemId(fetchedProbs[0].id)

        // Load test cases for available problems
        const allLoaded: TeacherTestCase[] = []
        for (const p of fetchedProbs) {
          try {
            const resTc = await api.getTestCases(p.id)
            if (resTc.success && Array.isArray(resTc.data?.testCases)) {
              for (const tc of resTc.data.testCases) {
                allLoaded.push({
                  id: tc.id,
                  problemId: p.id,
                  problemTitle: p.title,
                  input: tc.input,
                  expectedOutput: tc.expectedOutput,
                  visibility: tc.isSample ? 'Public' : 'Hidden',
                  createdAt: tc.createdAt ? new Date(tc.createdAt).toISOString().split('T')[0] : '2026-10-15',
                })
              }
            }
          } catch {
            // Teacher might not own all problems in shared library
          }
        }
        setTestCases(allLoaded)
      }
    }
    loadProblemsAndTestCases()
  }, [])

  const filteredTestCases = testCases.filter(
    (tc) => selectedProblemId === 'All' || tc.problemId === selectedProblemId
  )

  const handleAddTestCase = async () => {
    if (!newInput || !newOutput) {
      setToast('⚠️ Please enter input and expected output.')
      setTimeout(() => setToast(''), 3000)
      return
    }

    const prob = problemsList.find((p) => p.id === newProblemId)
    const res = await api.createTestCase(newProblemId, {
      input: newInput,
      expectedOutput: newOutput,
      isSample: newVisibility === 'Public',
      isHidden: newVisibility === 'Hidden'
    })

    if (!res.success) {
      setToast(`⚠️ ${res.message || 'Failed to add testcase on server.'}`)
      setTimeout(() => setToast(''), 3000)
      return
    }

    const createdId = res.data?.testCase?.id || res.data?.id || `tc-${Date.now()}`
    const newTc: TeacherTestCase = {
      id: createdId,
      problemId: newProblemId,
      problemTitle: prob ? prob.title : 'Problem',
      input: newInput,
      expectedOutput: newOutput,
      visibility: newVisibility,
      createdAt: new Date().toISOString().split('T')[0],
    }

    setTestCases([newTc, ...testCases])
    setShowAddModal(false)
    setNewInput('')
    setNewOutput('')
    setToast('🧪 New testcase added successfully.')
    setTimeout(() => setToast(''), 3000)
  }

  const confirmDelete = async () => {
    if (!testCaseToDelete) return
    const res = await api.deleteTestCase(testCaseToDelete.id)
    if (res.success) {
      setTestCases(testCases.filter((tc) => tc.id !== testCaseToDelete.id))
      setToast('🗑️ Test case deleted successfully from database.')
    } else {
      setToast(`⚠️ ${res.message || 'Failed to delete testcase.'}`)
    }
    setTestCaseToDelete(null)
    setTimeout(() => setToast(''), 3000)
  }

  const toggleVisibility = (tcId: string) => {
    setTestCases(
      testCases.map((tc) =>
        tc.id === tcId
          ? { ...tc, visibility: tc.visibility === 'Public' ? 'Hidden' : 'Public' }
          : tc
      )
    )
  }

  return (
    <TeacherLayout title="Test Case Repository">
      {toast && (
        <div className="tch-toast-container">
          <div className="tch-toast">
            <span>{toast}</span>
          </div>
        </div>
      )}

      <div className="tch-card">
        <div className="tch-card-header">
          <h2 className="tch-card-title">🧪 Test Cases ({filteredTestCases.length})</h2>
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            <select
              className="tch-select"
              style={{ width: '220px' }}
              value={selectedProblemId}
              onChange={(e) => setSelectedProblemId(e.target.value)}
            >
              <option value="All">All Problems</option>
              {problemsList.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.title}
                </option>
              ))}
            </select>
            <button className="tch-btn tch-btn-primary" onClick={() => setShowAddModal(true)}>
              + Add Test Case
            </button>
          </div>
        </div>

        {filteredTestCases.length === 0 ? (
          <div
            style={{
              textAlign: 'center',
              padding: '48px 16px',
              color: 'var(--color-muted)',
              background: 'rgba(255, 255, 255, 0.02)',
              borderRadius: '8px',
              border: '1px dashed var(--color-border)',
              margin: '12px 0',
            }}
          >
            <p style={{ fontSize: '14px', margin: '0 0 8px 0', color: 'var(--cc-foreground)', fontWeight: 500 }}>
              No test cases found
            </p>
            <p style={{ fontSize: '13px', margin: 0 }}>
              Select a problem above or click "+ Add Test Case" to configure test cases.
            </p>
          </div>
        ) : (
          <div className="tch-table-wrapper">
            <table className="tch-table">
              <thead>
                <tr>
                  <th>Problem</th>
                  <th>Input Snippet</th>
                  <th>Expected Output</th>
                  <th>Visibility</th>
                  <th>Created At</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredTestCases.map((tc) => (
                  <tr key={tc.id}>
                    <td style={{ fontWeight: 600, color: 'var(--cc-foreground)' }}>{tc.problemTitle}</td>
                    <td>
                      <code style={{ background: 'var(--color-bg)', padding: '4px 8px', borderRadius: '4px', fontSize: '12px', border: '1px solid var(--color-border)' }}>
                        {tc.input.replace(/\n/g, ' ↵ ')}
                      </code>
                    </td>
                    <td>
                      <code style={{ background: 'var(--color-bg)', padding: '4px 8px', borderRadius: '4px', fontSize: '12px', border: '1px solid var(--color-border)' }}>
                        {tc.expectedOutput}
                      </code>
                    </td>
                    <td>
                      <button
                        onClick={() => toggleVisibility(tc.id)}
                        className={`tch-badge ${tc.visibility === 'Hidden' ? 'tch-badge-hidden' : 'tch-badge-public'}`}
                        style={{ cursor: 'pointer', border: 'none' }}
                        title="Click to toggle visibility"
                      >
                        {tc.visibility === 'Hidden' ? '🔒 Hidden' : '👁️ Public'}
                      </button>
                    </td>
                    <td style={{ fontSize: '12px', color: 'var(--color-muted)' }}>{tc.createdAt}</td>
                    <td>
                      <button
                        className="tch-btn tch-btn-danger"
                        style={{ fontSize: '11px', padding: '4px 8px' }}
                        onClick={() => setTestCaseToDelete(tc)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add Test Case Modal */}
      {showAddModal && (
        <div className="tch-modal-overlay" onClick={() => setShowAddModal(false)}>
          <div className="tch-modal" onClick={(e) => e.stopPropagation()}>
            <div className="tch-modal-header">
              <h3 className="tch-modal-title">🧪 Add New Test Case</h3>
              <button onClick={() => setShowAddModal(false)} style={{ background: 'transparent', border: 'none', color: 'var(--color-muted)', fontSize: '18px', cursor: 'pointer' }}>✕</button>
            </div>
            <div className="tch-modal-body">
              <div>
                <label style={{ display: 'block', fontSize: '12px', color: 'var(--color-muted)', marginBottom: '4px' }}>Select Problem</label>
                <select className="tch-select" value={newProblemId} onChange={(e) => setNewProblemId(e.target.value)}>
                  {problemsList.map((p) => (
                    <option key={p.id} value={p.id}>{p.title}</option>
                  ))}
                </select>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '12px', color: 'var(--color-muted)', marginBottom: '4px' }}>Input</label>
                <textarea className="tch-textarea" rows={3} placeholder="Enter input data..." value={newInput} onChange={(e) => setNewInput(e.target.value)} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '12px', color: 'var(--color-muted)', marginBottom: '4px' }}>Expected Output</label>
                <textarea className="tch-textarea" rows={2} placeholder="Enter expected output..." value={newOutput} onChange={(e) => setNewOutput(e.target.value)} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '12px', color: 'var(--color-muted)', marginBottom: '4px' }}>Visibility</label>
                <select className="tch-select" value={newVisibility} onChange={(e) => setNewVisibility(e.target.value as any)}>
                  <option value="Hidden">🔒 Hidden (Evaluation Only)</option>
                  <option value="Public">👁️ Public (Visible to Student)</option>
                </select>
              </div>
            </div>
            <div className="tch-modal-footer">
              <button className="tch-btn tch-btn-ghost" onClick={() => setShowAddModal(false)}>Cancel</button>
              <button className="tch-btn tch-btn-primary" onClick={handleAddTestCase}>Add Test Case</button>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Modal for Delete */}
      {testCaseToDelete && (
        <div className="tch-modal-overlay" onClick={() => setTestCaseToDelete(null)}>
          <div className="tch-modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '420px' }}>
            <div className="tch-modal-header">
              <h3 className="tch-modal-title" style={{ color: 'var(--cc-destructive)' }}>⚠️ Delete Test Case</h3>
              <button onClick={() => setTestCaseToDelete(null)} style={{ background: 'transparent', border: 'none', color: 'var(--color-muted)', fontSize: '18px', cursor: 'pointer' }}>✕</button>
            </div>
            <div className="tch-modal-body">
              <p style={{ fontSize: '14px', color: 'var(--cc-foreground)', margin: 0 }}>
                Are you sure you want to delete this test case?
              </p>
              <p style={{ fontSize: '12px', color: 'var(--color-muted)', marginTop: '8px', margin: 0 }}>
                Problem: <strong>{testCaseToDelete.problemTitle}</strong>
              </p>
            </div>
            <div className="tch-modal-footer">
              <button className="tch-btn tch-btn-ghost" onClick={() => setTestCaseToDelete(null)}>Cancel</button>
              <button className="tch-btn tch-btn-danger" onClick={confirmDelete}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </TeacherLayout>
  )
}
