import { useState, FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { TeacherLayout } from '../../components/teacher/TeacherLayout'

interface TestCaseItem {
  id: string
  input: string
  expectedOutput: string
  visibility: 'Public' | 'Hidden'
}

export function CreateProblem() {
  const navigate = useNavigate()
  const [title, setTitle] = useState('')
  const [difficulty, setDifficulty] = useState<'Easy' | 'Medium' | 'Hard'>('Easy')
  const [topic, setTopic] = useState('Arrays & Hashing')
  const [description, setDescription] = useState('')
  const [constraints, setConstraints] = useState('')
  const [inputFormat, setInputFormat] = useState('')
  const [outputFormat, setOutputFormat] = useState('')
  const [exampleInput, setExampleInput] = useState('')
  const [exampleOutput, setExampleOutput] = useState('')
  const [explanation, setExplanation] = useState('')

  const [testCases, setTestCases] = useState<TestCaseItem[]>([
    { id: '1', input: '2 7 11 15\n9', expectedOutput: '0 1', visibility: 'Public' },
    { id: '2', input: '3 3\n6', expectedOutput: '0 1', visibility: 'Hidden' },
  ])

  const [toast, setToast] = useState('')

  const addTestCase = () => {
    setTestCases([
      ...testCases,
      { id: Date.now().toString(), input: '', expectedOutput: '', visibility: 'Hidden' },
    ])
  }

  const removeTestCase = (id: string) => {
    setTestCases(testCases.filter((tc) => tc.id !== id))
  }

  const updateTestCase = (id: string, field: keyof TestCaseItem, value: string) => {
    setTestCases(
      testCases.map((tc) => (tc.id === id ? { ...tc, [field]: value } : tc))
    )
  }

  const handleSubmit = (e: FormEvent, isDraft = false) => {
    e.preventDefault()
    if (!title || !description) {
      setToast('⚠️ Please provide at least Problem Title and Description.')
      setTimeout(() => setToast(''), 3000)
      return
    }

    setToast(isDraft ? '💾 Draft saved successfully!' : '🚀 Problem published successfully!')
    setTimeout(() => {
      navigate('/teacher/problems')
    }, 1000)
  }

  return (
    <TeacherLayout title="Create New Problem">
      {toast && (
        <div className="tch-toast-container">
          <div className="tch-toast">
            <span>{toast}</span>
          </div>
        </div>
      )}

      <form onSubmit={(e) => handleSubmit(e, false)} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
        {/* Basic Information */}
        <div className="tch-card">
          <h2 className="tch-card-title">📝 Problem Metadata</h2>
          
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: '16px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '12px', color: 'var(--color-muted)', marginBottom: '6px' }}>Problem Title *</label>
              <input
                type="text"
                className="tch-input"
                placeholder="e.g. Valid Anagram"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '12px', color: 'var(--color-muted)', marginBottom: '6px' }}>Difficulty *</label>
              <select
                className="tch-select"
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value as any)}
              >
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Hard">Hard</option>
              </select>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '12px', color: 'var(--color-muted)', marginBottom: '6px' }}>Topic / Tag *</label>
              <select
                className="tch-select"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
              >
                <option value="Arrays & Hashing">Arrays & Hashing</option>
                <option value="Two Pointers">Two Pointers</option>
                <option value="Linked List">Linked List</option>
                <option value="Trees & Graph">Trees & Graph</option>
                <option value="Dynamic Programming">Dynamic Programming</option>
              </select>
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '12px', color: 'var(--color-muted)', marginBottom: '6px' }}>Problem Description *</label>
            <textarea
              className="tch-textarea"
              rows={5}
              placeholder="Describe the problem statement, context, and goals..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '12px', color: 'var(--color-muted)', marginBottom: '6px' }}>Input Format</label>
              <textarea
                className="tch-textarea"
                rows={3}
                placeholder="Line 1: space-separated integers..."
                value={inputFormat}
                onChange={(e) => setInputFormat(e.target.value)}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '12px', color: 'var(--color-muted)', marginBottom: '6px' }}>Output Format</label>
              <textarea
                className="tch-textarea"
                rows={3}
                placeholder="Single integer result..."
                value={outputFormat}
                onChange={(e) => setOutputFormat(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '12px', color: 'var(--color-muted)', marginBottom: '6px' }}>Constraints</label>
            <input
              type="text"
              className="tch-input"
              placeholder="e.g. 1 <= nums.length <= 10^5"
              value={constraints}
              onChange={(e) => setConstraints(e.target.value)}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '12px', color: 'var(--color-muted)', marginBottom: '6px' }}>Example Input</label>
              <textarea
                className="tch-textarea"
                rows={3}
                placeholder="Sample input data..."
                value={exampleInput}
                onChange={(e) => setExampleInput(e.target.value)}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '12px', color: 'var(--color-muted)', marginBottom: '6px' }}>Example Output</label>
              <textarea
                className="tch-textarea"
                rows={3}
                placeholder="Sample output data..."
                value={exampleOutput}
                onChange={(e) => setExampleOutput(e.target.value)}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '12px', color: 'var(--color-muted)', marginBottom: '6px' }}>Explanation</label>
              <textarea
                className="tch-textarea"
                rows={3}
                placeholder="Why this sample output is correct..."
                value={explanation}
                onChange={(e) => setExplanation(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Test Case Management */}
        <div className="tch-card">
          <div className="tch-card-header">
            <h2 className="tch-card-title">🧪 Test Case Management</h2>
            <button
              type="button"
              className="tch-btn tch-btn-ghost"
              onClick={addTestCase}
            >
              + Add Test Case
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {testCases.map((tc, idx) => (
              <div
                key={tc.id}
                style={{
                  background: 'var(--color-bg)',
                  border: '1px solid var(--color-border)',
                  borderRadius: '8px',
                  padding: '16px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '12px',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontWeight: 600, fontSize: '13px', color: '#f8fafc' }}>
                    Test Case #{idx + 1}
                  </span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', cursor: 'pointer' }}>
                      <input
                        type="checkbox"
                        checked={tc.visibility === 'Hidden'}
                        onChange={(e) =>
                          updateTestCase(tc.id, 'visibility', e.target.checked ? 'Hidden' : 'Public')
                        }
                      />
                      {tc.visibility === 'Hidden' ? '🔒 Hidden Test Case' : '👁️ Public Test Case'}
                    </label>
                    {testCases.length > 1 && (
                      <button
                        type="button"
                        className="tch-btn tch-btn-danger"
                        style={{ padding: '2px 6px', fontSize: '11px' }}
                        onClick={() => removeTestCase(tc.id)}
                      >
                        Remove
                      </button>
                    )}
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '11px', color: 'var(--color-muted)', marginBottom: '4px' }}>Input</label>
                    <textarea
                      className="tch-textarea"
                      rows={2}
                      style={{ fontFamily: 'var(--font-mono)', fontSize: '12px' }}
                      value={tc.input}
                      onChange={(e) => updateTestCase(tc.id, 'input', e.target.value)}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '11px', color: 'var(--color-muted)', marginBottom: '4px' }}>Expected Output</label>
                    <textarea
                      className="tch-textarea"
                      rows={2}
                      style={{ fontFamily: 'var(--font-mono)', fontSize: '12px' }}
                      value={tc.expectedOutput}
                      onChange={(e) => updateTestCase(tc.id, 'expectedOutput', e.target.value)}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Submit Actions */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
          <button
            type="button"
            className="tch-btn tch-btn-ghost"
            onClick={() => navigate('/teacher/problems')}
          >
            Cancel
          </button>
          <button
            type="button"
            className="tch-btn tch-btn-ghost"
            onClick={(e) => handleSubmit(e, true)}
          >
            Save Draft
          </button>
          <button type="submit" className="tch-btn tch-btn-primary">
            🚀 Publish Problem
          </button>
        </div>
      </form>
    </TeacherLayout>
  )
}
