import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { AppHeader } from '../components/AppHeader'
import { MOCK_PROBLEMS, Problem } from '../data/mockData'

export function ProblemDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [problem, setProblem] = useState<Problem | null>(null)
  const [language, setLanguage] = useState<string>('cpp')
  const [code, setCode] = useState<string>('')
  const [customInput, setCustomInput] = useState<string>('')
  const [showInput, setShowInput] = useState<boolean>(false)
  const [isRunning, setIsRunning] = useState<boolean>(false)
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false)
  const [output, setOutput] = useState<{ status: 'idle' | 'accepted' | 'error' | 'running'; message: string; runtime?: string; memory?: string } | null>(null)

  useEffect(() => {
    const found = MOCK_PROBLEMS.find((p) => p.id === id) || MOCK_PROBLEMS[0]
    setProblem(found)
    setCode(found.starterCode[language] || found.starterCode['cpp'])
  }, [id, language])

  if (!problem) return null

  const handleLanguageChange = (newLang: string) => {
    setLanguage(newLang)
    if (problem.starterCode[newLang]) {
      setCode(problem.starterCode[newLang])
    }
  }

  const handleRun = () => {
    setIsRunning(true)
    setOutput({ status: 'running', message: 'Compiling and executing code...' })
    setTimeout(() => {
      setIsRunning(false)
      setOutput({
        status: 'accepted',
        message: 'Code executed successfully!\nOutput: [0, 1]\nExpected: [0, 1]',
        runtime: '12ms',
        memory: '14.2MB'
      })
    }, 600)
  }

  const handleSubmit = () => {
    setIsSubmitting(true)
    setOutput({ status: 'running', message: 'Running test cases against Judge engine...' })
    setTimeout(() => {
      setIsSubmitting(false)
      setOutput({
        status: 'accepted',
        message: '✓ Accepted — 100% test cases passed (15/15 test cases)',
        runtime: '4ms',
        memory: '10.2MB'
      })
    }, 800)
  }

  const getDiffColor = (d: string) => d === 'Easy' ? '#4ade80' : d === 'Medium' ? '#fb923c' : '#f472b6'

  return (
    <div style={{ background: 'var(--color-bg)', minHeight: '100vh', color: 'var(--color-text)', display: 'flex', flexDirection: 'column' }}>
      <AppHeader activeTab="/problems" />

      {/* Main IDE Container */}
      <div style={{
        flex: 1, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1px',
        background: 'var(--color-border)', minHeight: 'calc(100vh - 64px)',
      }}>
        {/* Left Panel — Problem Details */}
        <div style={{
          background: 'var(--color-surface)', padding: '24px 32px', overflowY: 'auto',
          display: 'flex', flexDirection: 'column', gap: '20px',
        }}>
          <div>
            <button
              onClick={() => navigate('/problems')}
              style={{
                background: 'transparent', border: 'none', color: 'var(--color-accent)',
                fontFamily: 'var(--font-body)', fontSize: '0.85rem', fontWeight: 500,
                cursor: 'pointer', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '6px',
              }}
            >
              ← Back to Problems
            </button>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', fontWeight: 800, color: '#f8fafc', margin: 0 }}>
                {problem.id}. {problem.title}
              </h1>
              <span style={{
                fontFamily: 'var(--font-mono)', fontSize: '11px', fontWeight: 600,
                padding: '3px 9px', borderRadius: '5px',
                color: getDiffColor(problem.difficulty),
                background: `${getDiffColor(problem.difficulty)}15`,
                border: `1px solid ${getDiffColor(problem.difficulty)}30`,
              }}>
                ● {problem.difficulty}
              </span>
            </div>
          </div>

          {/* Tags */}
          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
            {problem.tags.map((t) => (
              <span key={t} style={{
                fontFamily: 'var(--font-mono)', fontSize: '11px', padding: '3px 9px',
                borderRadius: '4px', background: 'rgba(255,255,255,0.04)', color: 'var(--color-muted)',
              }}>{t}</span>
            ))}
          </div>

          <div style={{ borderTop: '1px solid var(--color-border)', paddingTop: '16px' }}>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1rem', fontWeight: 700, color: '#f8fafc', marginBottom: '10px' }}>
              Description
            </h3>
            <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.9rem', color: 'var(--color-text)', lineHeight: 1.6, whiteSpace: 'pre-line' }}>
              {problem.description}
            </p>
          </div>

          {/* Examples */}
          <div>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1rem', fontWeight: 700, color: '#f8fafc', marginBottom: '12px' }}>
              Examples
            </h3>
            {problem.examples.map((ex, idx) => (
              <div key={idx} style={{
                background: 'rgba(255,255,255,0.02)', border: '1px solid var(--color-border)',
                borderRadius: '8px', padding: '14px', marginBottom: '12px', fontFamily: 'var(--font-mono)', fontSize: '0.83rem',
              }}>
                <div><strong style={{ color: 'var(--color-accent)' }}>Input:</strong> {ex.input}</div>
                <div style={{ marginTop: '4px' }}><strong style={{ color: 'var(--color-green)' }}>Output:</strong> {ex.output}</div>
                {ex.explanation && <div style={{ marginTop: '6px', color: 'var(--color-muted)' }}><strong>Explanation:</strong> {ex.explanation}</div>}
              </div>
            ))}
          </div>

          {/* Constraints */}
          <div>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1rem', fontWeight: 700, color: '#f8fafc', marginBottom: '10px' }}>
              Constraints
            </h3>
            <ul style={{ paddingLeft: '20px', fontFamily: 'var(--font-mono)', fontSize: '0.83rem', color: 'var(--color-muted)', lineHeight: 1.7 }}>
              {problem.constraints.map((c, idx) => (
                <li key={idx}>{c}</li>
              ))}
            </ul>
          </div>
        </div>

        {/* Right Panel — Code Editor IDE */}
        <div style={{ background: '#080c14', display: 'flex', flexDirection: 'column' }}>
          {/* Editor Header / Language Switcher */}
          <div style={{
            padding: '12px 18px', background: 'rgba(255,255,255,0.02)',
            borderBottom: '1px solid var(--color-border)', display: 'flex',
            alignItems: 'center', justifyContent: 'space-between',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--color-muted)' }}>Language:</span>
              <select
                value={language}
                onChange={(e) => handleLanguageChange(e.target.value)}
                style={{
                  background: 'var(--color-surface)', border: '1px solid var(--color-border)',
                  color: '#f8fafc', borderRadius: '6px', padding: '5px 12px',
                  fontFamily: 'var(--font-mono)', fontSize: '0.82rem', outline: 'none', cursor: 'pointer',
                }}
              >
                <option value="cpp">C++ 17</option>
                <option value="python">Python 3</option>
                <option value="java">Java 21</option>
                <option value="javascript">JavaScript</option>
              </select>
            </div>
            <button
              onClick={() => setCode(problem.starterCode[language] || '')}
              style={{
                background: 'transparent', border: '1px solid var(--color-border)',
                color: 'var(--color-muted)', borderRadius: '6px', padding: '4px 10px',
                fontFamily: 'var(--font-mono)', fontSize: '11px', cursor: 'pointer',
              }}
            >
              🔄 Reset Template
            </button>
          </div>

          {/* Code Textarea Input */}
          <div style={{ flex: 1, position: 'relative', display: 'flex' }}>
            <textarea
              value={code}
              onChange={(e) => setCode(e.target.value)}
              spellCheck={false}
              style={{
                width: '100%', height: '100%', minHeight: '380px',
                background: '#080c14', color: '#e2e8f0',
                fontFamily: 'var(--font-mono)', fontSize: '13.5px', lineHeight: '1.7',
                padding: '16px 20px', border: 'none', outline: 'none', resize: 'none',
              }}
            />
          </div>

          {/* Custom Input Toggle & Output Display */}
          {showInput && (
            <div style={{ padding: '12px 18px', borderTop: '1px solid var(--color-border)', background: 'var(--color-surface)' }}>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--color-muted)', marginBottom: '6px' }}>Test Input:</div>
              <textarea
                value={customInput}
                onChange={(e) => setCustomInput(e.target.value)}
                placeholder="nums = [2,7,11,15], target = 9"
                style={{
                  width: '100%', height: '60px', background: '#080c14',
                  border: '1px solid var(--color-border)', borderRadius: '6px',
                  color: '#e2e8f0', fontFamily: 'var(--font-mono)', fontSize: '12px',
                  padding: '8px 10px', outline: 'none', resize: 'none',
                }}
              />
            </div>
          )}

          {/* Output Result Console */}
          {output && (
            <div style={{
              padding: '14px 18px',
              borderTop: '1px solid var(--color-border)',
              background: output.status === 'accepted' ? 'rgba(74,222,128,0.06)' : 'rgba(255,255,255,0.03)',
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                <span style={{
                  fontFamily: 'var(--font-mono)', fontSize: '12px', fontWeight: 600,
                  color: output.status === 'accepted' ? 'var(--color-green)' : 'var(--color-accent)',
                }}>
                  {output.status === 'running' ? '⏳ Executing...' : 'Result Output:'}
                </span>
                {output.runtime && (
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--color-muted)' }}>
                    Runtime: {output.runtime} · Memory: {output.memory}
                  </span>
                )}
              </div>
              <pre style={{
                fontFamily: 'var(--font-mono)', fontSize: '12.5px', color: '#f8fafc',
                margin: 0, whiteSpace: 'pre-wrap', lineHeight: 1.5,
              }}>{output.message}</pre>
            </div>
          )}

          {/* Action Footer */}
          <div style={{
            padding: '12px 18px', background: 'rgba(255,255,255,0.02)',
            borderTop: '1px solid var(--color-border)', display: 'flex',
            alignItems: 'center', justifyContent: 'space-between',
          }}>
            <button
              onClick={() => setShowInput(!showInput)}
              style={{
                background: 'transparent', border: 'none', color: 'var(--color-muted)',
                fontFamily: 'var(--font-mono)', fontSize: '12px', cursor: 'pointer',
              }}
            >
              {showInput ? '▼ Hide Custom Input' : '▲ Custom Test Case'}
            </button>

            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                onClick={handleRun}
                disabled={isRunning || isSubmitting}
                style={{
                  fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: '0.85rem',
                  color: '#f8fafc', background: 'transparent',
                  border: '1px solid var(--color-border)', borderRadius: '6px',
                  padding: '8px 18px', cursor: 'pointer', opacity: isRunning ? 0.7 : 1,
                }}
              >
                {isRunning ? 'Running...' : '▶ Run Code'}
              </button>
              <button
                onClick={handleSubmit}
                disabled={isRunning || isSubmitting}
                style={{
                  fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '0.85rem',
                  color: '#080c14', background: 'var(--color-accent)',
                  border: 'none', borderRadius: '6px', padding: '8px 22px',
                  cursor: 'pointer', boxShadow: '0 4px 16px rgba(34,211,238,0.25)',
                  opacity: isSubmitting ? 0.7 : 1,
                }}
              >
                {isSubmitting ? 'Submitting...' : '✓ Submit Solution'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
