import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { AppHeader } from '../components/AppHeader'
import { MOCK_PROBLEMS, Problem } from '../data/mockData'
import { api, getAuthToken } from '../services/api'

const MAP_LANGUAGE_TO_ENUM: Record<string, string> = {
  cpp: 'CPP',
  c: 'C',
  python: 'PYTHON',
  py: 'PYTHON',
  javascript: 'JAVASCRIPT',
  js: 'JAVASCRIPT',
  typescript: 'TYPESCRIPT',
  ts: 'TYPESCRIPT',
  java: 'JAVA'
}

interface SampleCaseResult {
  caseNumber: number
  status: string
  input?: string
  expectedOutput?: string
  actualOutput?: string | null
  runtime?: number | null
  memory?: number | null
  errorMessage?: string | null
}

interface OutputState {
  status: 'idle' | 'accepted' | 'wrong_answer' | 'compilation_error' | 'runtime_error' | 'time_limit_exceeded' | 'memory_limit_exceeded' | 'unconfigured' | 'error' | 'running'
  message: string
  rawStatus?: string
  passedTestCases?: number
  totalTestCases?: number
  runtime?: string
  memory?: string
  isRun?: boolean
  sampleCases?: SampleCaseResult[]
}

interface EditorialData {
  approach?: string
  algorithm?: string[]
  timeComplexity?: string
  spaceComplexity?: string
  exampleWalkthrough?: string
}

interface ProblemWithLearning extends Problem {
  hints?: string[]
  editorial?: EditorialData | null
}

export function ProblemDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [problem, setProblem] = useState<ProblemWithLearning | null>(null)
  const [language, setLanguage] = useState<string>('cpp')
  const [code, setCode] = useState<string>('')
  const [codeByLang, setCodeByLang] = useState<Record<string, string>>({})
  const [customInput, setCustomInput] = useState<string>('')
  const [showInput, setShowInput] = useState<boolean>(false)
  const [isRunning, setIsRunning] = useState<boolean>(false)
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false)
  const [isFocused, setIsFocused] = useState<boolean>(false)
  const [output, setOutput] = useState<OutputState | null>(null)
  const [selectedSampleIndex, setSelectedSampleIndex] = useState<number>(0)

  // Learning tabs & progressive hints state
  const [activeTab, setActiveTab] = useState<'description' | 'editorial' | 'submissions'>('description')
  const [unlockedHints, setUnlockedHints] = useState<number[]>([])
  const [problemSubmissions, setProblemSubmissions] = useState<any[]>([])
  const [loadingSubmissions, setLoadingSubmissions] = useState<boolean>(false)

  const loadSubmissionsForProblem = async (probId: string) => {
    setLoadingSubmissions(true)
    try {
      const res = await api.getSubmissions({ problemId: probId, limit: 15 })
      if (res.success && res.data?.submissions) {
        setProblemSubmissions(res.data.submissions)
      }
    } catch {
      // ignore
    } finally {
      setLoadingSubmissions(false)
    }
  }

  useEffect(() => {
    async function loadProblemData() {
      if (!id) return
      setOutput(null) // Reset stale output when switching problems
      setUnlockedHints([])
      const res = await api.getProblem(id)
      if (res.success && res.data?.problem) {
        const p = res.data.problem
        const formattedProb: ProblemWithLearning = {
          id: p.id,
          title: p.title,
          difficulty: (p.difficulty ? p.difficulty.charAt(0) + p.difficulty.slice(1).toLowerCase() : 'Easy') as any,
          category: p.category || 'Algorithms',
          tags: Array.isArray(p.tags) && p.tags.length > 0 ? p.tags : ['DSA'],
          acceptance: p.acceptance || '—',
          submissionsCount: p.submissionsCount || 0,
          solvedStatus: p.solvedStatus || 'Unsolved',
          description: p.description || '',
          examples: p.examples || [],
          constraints: p.constraints || [],
          starterCode: typeof p.starterCode === 'object' && p.starterCode ? p.starterCode : {},
          hints: Array.isArray(p.hints) ? p.hints : [],
          editorial: p.editorial || null
        }
        setProblem(formattedProb)
        const initialCode = formattedProb.starterCode[language] || formattedProb.starterCode['cpp'] || ''
        setCode(initialCode)
        setCodeByLang({ [language]: initialCode })
        loadSubmissionsForProblem(p.id)
        return
      }

      // Fallback to mock data if not found on backend
      const found = MOCK_PROBLEMS.find((p) => p.id === id) || MOCK_PROBLEMS[0]
      setProblem(found)
      const initialCode = found.starterCode[language] || found.starterCode['cpp'] || ''
      setCode(initialCode)
      setCodeByLang({ [language]: initialCode })
    }

    loadProblemData()
  }, [id])

  if (!problem) return null

  const handleLanguageChange = (newLang: string) => {
    setCodeByLang(prev => {
      const updated = { ...prev, [language]: code }
      const nextCode = updated[newLang] !== undefined
        ? updated[newLang]
        : (problem?.starterCode?.[newLang] || '')
      setCode(nextCode)
      return updated
    })
    setLanguage(newLang)
  }

  const handleCodeChange = (newCode: string) => {
    setCode(newCode)
    setCodeByLang(prev => ({ ...prev, [language]: newCode }))
  }

  const handleRun = async () => {
    if (!code || code.trim() === '') {
      setOutput({
        status: 'error',
        message: 'Please write some code before running.'
      })
      return
    }

    const token = getAuthToken()
    if (!token) {
      setOutput({
        status: 'error',
        message: 'Please login to run code.'
      })
      return
    }

    setIsRunning(true)
    setOutput({ status: 'running', message: 'Executing code against public sample test cases...' })

    try {
      const mappedLanguage = MAP_LANGUAGE_TO_ENUM[language.toLowerCase()] || language.toUpperCase()
      const res = await api.runCode(problem.id, mappedLanguage, code)

      if (res.error === 'JUDGE0_NOT_CONFIGURED') {
        setOutput({
          status: 'unconfigured',
          message: 'Code execution service is not configured yet.'
        })
        return
      }

      if (
        res.error === 'JUDGE0_UNAVAILABLE' ||
        res.error === 'JUDGE0_TIMEOUT' ||
        res.error === 'JUDGE0_RATE_LIMITED' ||
        res.error === 'HTTP_502' ||
        res.error === 'HTTP_503' ||
        res.error === 'HTTP_504'
      ) {
        setOutput({
          status: 'error',
          message: res.message || 'Code execution service is temporarily unavailable. Please try again.'
        })
        return
      }

      if (res.error === 'HTTP_401') {
        setOutput({
          status: 'error',
          message: 'Please login again to run code.'
        })
        return
      }

      if (!res.success) {
        setOutput({
          status: 'error',
          message: res.message || 'Execution failed.'
        })
        return
      }

      const runData = res.data?.data || res.data
      if (!runData) {
        setOutput({
          status: 'error',
          message: 'Invalid response format received from server.'
        })
        return
      }

      const statusEnum = runData.status
      const passed = runData.passedSampleCases ?? 0
      const total = runData.totalSampleCases ?? 0
      const sampleCases: SampleCaseResult[] = runData.sampleCases || []

      let internalStatus: OutputState['status'] = 'error'
      let resultMsg = ''

      if (statusEnum === 'ACCEPTED') {
        internalStatus = 'accepted'
        resultMsg = `✓ Sample Cases Passed — All ${passed}/${total} sample test cases passed.`
      } else if (statusEnum === 'WRONG_ANSWER') {
        internalStatus = 'wrong_answer'
        resultMsg = `✕ Wrong Answer — Passed ${passed}/${total} sample test cases.`
      } else if (statusEnum === 'COMPILATION_ERROR') {
        internalStatus = 'compilation_error'
        resultMsg = `⚠️ Compilation Error\n${runData.errorMessage || 'Failed to compile source code.'}`
      } else if (statusEnum === 'RUNTIME_ERROR') {
        internalStatus = 'runtime_error'
        resultMsg = `⚠️ Runtime Error\n${runData.errorMessage || 'Execution threw a runtime exception.'}`
      } else if (statusEnum === 'TIME_LIMIT_EXCEEDED') {
        internalStatus = 'time_limit_exceeded'
        resultMsg = `⏱️ Time Limit Exceeded\n${runData.errorMessage || 'Your code exceeded the execution time limit on sample test cases.'}`
      } else if (statusEnum === 'MEMORY_LIMIT_EXCEEDED') {
        internalStatus = 'memory_limit_exceeded'
        resultMsg = `💾 Memory Limit Exceeded\nYour code exceeded the memory limit on sample test cases.`
      } else {
        internalStatus = 'error'
        resultMsg = `${statusEnum}${runData.errorMessage ? `\n${runData.errorMessage}` : ''}`
      }

      setSelectedSampleIndex(0)
      setOutput({
        status: internalStatus,
        rawStatus: statusEnum,
        message: resultMsg,
        passedTestCases: passed,
        totalTestCases: total,
        runtime: runData.runtime !== undefined && runData.runtime !== null ? `${runData.runtime} ms` : undefined,
        memory: runData.memory !== undefined && runData.memory !== null ? `${runData.memory} KB` : undefined,
        isRun: true,
        sampleCases
      })
    } catch (err) {
      setOutput({
        status: 'error',
        message: 'Unable to connect to CampusCode server.'
      })
    } finally {
      setIsRunning(false)
    }
  }

  const handleSubmit = async () => {
    if (!code || code.trim() === '') {
      setOutput({
        status: 'error',
        message: 'Please write some code before submitting.'
      })
      return
    }

    const token = getAuthToken()
    if (!token) {
      setOutput({
        status: 'error',
        message: 'Please login to submit code.'
      })
      return
    }

    setIsSubmitting(true)
    setOutput({ status: 'running', message: 'Submitting solution to CampusCode evaluation engine...' })

    try {
      const mappedLanguage = MAP_LANGUAGE_TO_ENUM[language.toLowerCase()] || language.toUpperCase()
      const res = await api.submitCode(problem.id, mappedLanguage, code)

      if (res.error === 'JUDGE0_NOT_CONFIGURED') {
        setOutput({
          status: 'unconfigured',
          message: 'Code execution service is not configured yet.'
        })
        return
      }

      if (
        res.error === 'JUDGE0_UNAVAILABLE' ||
        res.error === 'JUDGE0_TIMEOUT' ||
        res.error === 'JUDGE0_RATE_LIMITED' ||
        res.error === 'HTTP_502' ||
        res.error === 'HTTP_503' ||
        res.error === 'HTTP_504'
      ) {
        setOutput({
          status: 'error',
          message: res.message || 'Code execution service is temporarily unavailable. Please try again.'
        })
        return
      }

      if (res.error === 'HTTP_401') {
        setOutput({
          status: 'error',
          message: 'Please login again to submit code.'
        })
        return
      }

      if (!res.success) {
        setOutput({
          status: 'error',
          message: res.message || 'Submission failed.'
        })
        return
      }

      const sub = res.data?.submission || res.data
      if (!sub) {
        setOutput({
          status: 'error',
          message: 'Invalid response format received from server.'
        })
        return
      }

      const statusEnum = sub.status
      const passed = sub.passedTestCases ?? 0
      const total = sub.totalTestCases ?? 0

      let internalStatus: OutputState['status'] = 'error'
      let resultMsg = ''

      if (statusEnum === 'ACCEPTED') {
        internalStatus = 'accepted'
        resultMsg = `✓ Accepted — 100% test cases passed (${passed}/${total} test cases)`
      } else if (statusEnum === 'WRONG_ANSWER') {
        internalStatus = 'wrong_answer'
        resultMsg = `✕ Wrong Answer — Passed ${passed}/${total} test cases`
      } else if (statusEnum === 'COMPILATION_ERROR') {
        internalStatus = 'compilation_error'
        resultMsg = `⚠️ Compilation Error\n${sub.errorMessage || 'Failed to compile source code.'}`
      } else if (statusEnum === 'RUNTIME_ERROR') {
        internalStatus = 'runtime_error'
        resultMsg = `⚠️ Runtime Error\n${sub.errorMessage || 'Execution threw a runtime exception.'}`
      } else if (statusEnum === 'TIME_LIMIT_EXCEEDED') {
        internalStatus = 'time_limit_exceeded'
        resultMsg = `⏱️ Time Limit Exceeded\n${sub.errorMessage || 'Your submission exceeded the CPU execution time limit.'}`
      } else if (statusEnum === 'MEMORY_LIMIT_EXCEEDED') {
        internalStatus = 'memory_limit_exceeded'
        resultMsg = `💾 Memory Limit Exceeded\nYour submission exceeded the maximum memory limit.`
      } else {
        internalStatus = 'error'
        resultMsg = `${statusEnum}${sub.errorMessage ? `\n${sub.errorMessage}` : ''}`
      }

      setOutput({
        status: internalStatus,
        rawStatus: statusEnum,
        message: resultMsg,
        passedTestCases: passed,
        totalTestCases: total,
        runtime: sub.runtime !== undefined && sub.runtime !== null ? `${sub.runtime} ms` : undefined,
        memory: sub.memory !== undefined && sub.memory !== null ? `${sub.memory} MB` : undefined,
        isRun: false,
        sampleCases: undefined
      })

      if (problem?.id) {
        loadSubmissionsForProblem(problem.id)
      }

    } catch (err) {
      setOutput({
        status: 'error',
        message: 'Unable to connect to CampusCode server.'
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const getDiffColor = (d: string) =>
    d === 'Easy' ? 'var(--cc-pass)' : d === 'Medium' ? 'var(--cc-signal)' : 'var(--cc-fail)'

  return (
    <div
      className="cc-ide-dark"
      style={{
        background: 'var(--cc-editor)',
        minHeight: '100vh',
        color: 'var(--cc-editor-fg)',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <AppHeader activeTab="/problems" />

      {/* Scoped Warm-Espresso Dark Editor Theme (matches landing page Workspace) */}
      <style>{`
        .cc-ide-dark .ide-grid {
          --color-bg: var(--cc-editor);
          --color-surface: var(--cc-editor-raised);
          --color-surface2: var(--cc-editor-raised);
          --color-text: var(--cc-editor-fg);
          --color-muted: var(--cc-editor-dim);
          --color-border: var(--cc-editor-line);
          --color-accent: var(--cc-signal);
          --color-accent2: var(--cc-signal);
          --color-green: var(--cc-pass);
          --color-orange: var(--cc-warn);
          --color-red: var(--cc-fail);
          --color-pink: var(--cc-fail);
        }
        @keyframes ideSpin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        @keyframes ideFadeIn {
          from { opacity: 0; transform: translateY(6px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes idePulseGlow {
          0%, 100% { opacity: 0.6; }
          50% { opacity: 1; }
        }
        @keyframes ideShake {
          0%, 100% { transform: translateX(0); }
          20%, 60% { transform: translateX(-4px); }
          40%, 80% { transform: translateX(4px); }
        }
        .ide-spin {
          animation: ideSpin 0.8s linear infinite;
        }
        .ide-fade-in {
          animation: ideFadeIn 0.25s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        .ide-shake {
          animation: ideShake 0.4s ease-in-out;
        }
        .ide-btn-submit {
          transition: background-color 0.15s ease, color 0.15s ease, transform 0.12s ease;
        }
        .ide-btn-submit:hover:not(:disabled) {
          background: var(--cc-editor-fg) !important;
          color: var(--cc-editor) !important;
        }
        .ide-btn-submit:active:not(:disabled) {
          transform: translateY(1px);
        }
        .ide-btn-run {
          transition: border-color 0.15s ease, background-color 0.15s ease, color 0.15s ease;
        }
        .ide-btn-run:hover:not(:disabled) {
          background: var(--cc-editor-raised) !important;
          border-color: var(--cc-editor-fg) !important;
          color: var(--cc-editor-fg) !important;
        }
        .ide-card-hover {
          transition: border-color 0.15s ease, background-color 0.15s ease;
        }
        .ide-card-hover:hover {
          border-color: var(--cc-signal) !important;
          background: var(--cc-editor-raised) !important;
        }
        @media (max-width: 960px) {
          .ide-grid {
            grid-template-columns: 1fr !important;
            min-height: auto !important;
          }
          .ide-problem-panel {
            max-height: 520px;
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .ide-spin, .ide-fade-in, .ide-shake, .ide-btn-submit {
            animation: none !important;
            transition: none !important;
          }
        }
      `}</style>

      {/* Main IDE Container */}
      <div className="ide-grid" style={{
        flex: 1, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1px',
        background: 'var(--cc-editor-line)', minHeight: 'calc(100vh - 64px)',
      }}>
        {/* Left Panel — Problem Details & Learning Experience */}
        <div className="ide-problem-panel" style={{
          background: 'var(--cc-editor)', padding: '24px 28px', overflowY: 'auto',
          display: 'flex', flexDirection: 'column', gap: '20px',
        }}>
          {/* Top Panel Navigation Tabs */}
          <div style={{
            display: 'flex', alignItems: 'center', gap: '6px',
            borderBottom: '1px solid rgba(255,255,255,0.08)', paddingBottom: '12px',
          }}>
            <button
              onClick={() => setActiveTab('description')}
              style={{
                padding: '6px 14px', borderRadius: '6px',
                fontFamily: 'var(--font-display)', fontSize: '0.84rem', fontWeight: 600,
                color: activeTab === 'description' ? '#f8fafc' : '#94a3b8',
                background: activeTab === 'description' ? 'rgba(240,86,47,0.15)' : 'transparent',
                border: activeTab === 'description' ? '1px solid rgba(240,86,47,0.3)' : '1px solid transparent',
                cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px',
                transition: 'all 0.15s',
              }}
            >
              <span>📄</span> Description
            </button>
            <button
              onClick={() => setActiveTab('editorial')}
              style={{
                padding: '6px 14px', borderRadius: '6px',
                fontFamily: 'var(--font-display)', fontSize: '0.84rem', fontWeight: 600,
                color: activeTab === 'editorial' ? '#f8fafc' : '#94a3b8',
                background: activeTab === 'editorial' ? 'rgba(240,86,47,0.15)' : 'transparent',
                border: activeTab === 'editorial' ? '1px solid rgba(240,86,47,0.3)' : '1px solid transparent',
                cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px',
                transition: 'all 0.15s',
              }}
            >
              <span>📖</span> Editorial
            </button>
            <button
              onClick={() => {
                setActiveTab('submissions')
                if (problem?.id) loadSubmissionsForProblem(problem.id)
              }}
              style={{
                padding: '6px 14px', borderRadius: '6px',
                fontFamily: 'var(--font-display)', fontSize: '0.84rem', fontWeight: 600,
                color: activeTab === 'submissions' ? '#f8fafc' : '#94a3b8',
                background: activeTab === 'submissions' ? 'rgba(240,86,47,0.15)' : 'transparent',
                border: activeTab === 'submissions' ? '1px solid rgba(240,86,47,0.3)' : '1px solid transparent',
                cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px',
                transition: 'all 0.15s',
              }}
            >
              <span>📝</span> Submissions
            </button>
          </div>

          {/* TAB 1: DESCRIPTION */}
          {activeTab === 'description' && (
            <>
              {/* Header & Back Navigation */}
              <div>
                <button
                  onClick={() => navigate('/problems')}
                  style={{
                    background: 'transparent', border: 'none', color: 'var(--cc-signal)',
                    fontFamily: 'var(--font-body)', fontSize: '0.82rem', fontWeight: 600,
                    cursor: 'pointer', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '6px',
                    padding: '4px 8px', borderRadius: '4px', marginLeft: '-8px',
                    transition: 'background 0.15s',
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(240,86,47,0.1)'}
                  onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <path d="M19 12H5M12 19l-7-7 7-7" />
                  </svg>
                  Back to Problems
                </button>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                  <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.55rem', fontWeight: 800, color: '#f8fafc', margin: 0, letterSpacing: '-0.02em' }}>
                    {problem.id}. {problem.title}
                  </h1>
                  <span style={{
                    fontFamily: 'var(--font-mono)', fontSize: '11px', fontWeight: 700,
                    padding: '4px 10px', borderRadius: '6px',
                    color: getDiffColor(problem.difficulty),
                    background: `${getDiffColor(problem.difficulty)}15`,
                    border: `1px solid ${getDiffColor(problem.difficulty)}35`,
                    display: 'inline-flex', alignItems: 'center', gap: '5px'
                  }}>
                    <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: getDiffColor(problem.difficulty) }}></span>
                    {problem.difficulty}
                  </span>
                </div>

                {/* Problem Metadata Pills */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginTop: '12px', flexWrap: 'wrap' }}>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: '#94a3b8', display: 'flex', alignItems: 'center', gap: '5px' }}>
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
                    Acceptance: <strong style={{ color: '#e2e8f0' }}>{problem.acceptance || '—'}</strong>
                  </span>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: '#94a3b8', display: 'flex', alignItems: 'center', gap: '5px' }}>
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg>
                    Submissions: <strong style={{ color: '#e2e8f0' }}>{problem.submissionsCount ? problem.submissionsCount.toLocaleString() : '0'}</strong>
                  </span>
                  {problem.category && (
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: '#cbd5e1', background: 'rgba(255,255,255,0.05)', padding: '2px 8px', borderRadius: '4px', border: '1px solid rgba(255,255,255,0.08)' }}>
                      #{problem.category}
                    </span>
                  )}
                  {problem.tags && problem.tags.map(t => (
                    <span key={t} style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: '#94a3b8', background: 'rgba(255,255,255,0.03)', padding: '2px 8px', borderRadius: '4px', border: '1px solid rgba(255,255,255,0.05)' }}>
                      {t}
                    </span>
                  ))}
                </div>
              </div>

              {/* Description */}
              <div style={{ lineHeight: 1.75, fontSize: '0.94rem', color: '#cbd5e1', fontFamily: 'var(--font-body)', whiteSpace: 'pre-line' }}>
                {problem.description}
              </div>

              {/* Examples Cards */}
              <div>
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '0.98rem', fontWeight: 700, color: '#f8fafc', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--cc-signal)" strokeWidth="2"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>
                  Examples
                </h3>
                {problem.examples.map((ex, idx) => (
                  <div key={idx} className="ide-card-hover" style={{
                    background: 'rgba(15,23,42,0.6)', border: '1px solid rgba(255,255,255,0.07)',
                    borderRadius: '10px', padding: '16px 18px', marginBottom: '14px', fontFamily: 'var(--font-mono)', fontSize: '0.83rem',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
                  }}>
                    <div style={{ color: '#94a3b8', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '8px', fontWeight: 700 }}>
                      Example {idx + 1}
                    </div>
                    <div style={{ marginBottom: '6px' }}><strong style={{ color: 'var(--cc-signal)' }}>Input:</strong> <span style={{ color: '#f1f5f9' }}>{ex.input}</span></div>
                    <div style={{ marginBottom: '6px' }}><strong style={{ color: 'var(--cc-pass)' }}>Output:</strong> <span style={{ color: '#f1f5f9' }}>{ex.output}</span></div>
                    {ex.explanation && <div style={{ color: '#94a3b8', fontSize: '0.8rem', marginTop: '8px', borderTop: '1px dashed rgba(255,255,255,0.08)', paddingTop: '8px' }}><strong style={{ color: '#cbd5e1' }}>Explanation:</strong> {ex.explanation}</div>}
                  </div>
                ))}
              </div>

              {/* Constraints */}
              <div>
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '0.98rem', fontWeight: 700, color: '#f8fafc', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--cc-syn-type)" strokeWidth="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
                  Constraints
                </h3>
                <ul style={{ paddingLeft: '22px', fontFamily: 'var(--font-mono)', fontSize: '0.83rem', color: '#94a3b8', lineHeight: 1.8, margin: 0 }}>
                  {problem.constraints.map((c, idx) => (
                    <li key={idx} style={{ marginBottom: '4px' }}>
                      <code style={{ background: 'rgba(255,255,255,0.04)', padding: '2px 6px', borderRadius: '4px', color: '#e2e8f0', border: '1px solid rgba(255,255,255,0.06)' }}>{c}</code>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Progressive Hints Section */}
              {problem.hints && problem.hints.length > 0 && (
                <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '20px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
                    <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '0.98rem', fontWeight: 700, color: '#f8fafc', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span>💡</span> Progressive Hints ({unlockedHints.length}/{problem.hints.length})
                    </h3>
                    {unlockedHints.length < problem.hints.length && (
                      <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--color-muted)' }}>
                        Unlock hints sequentially as needed
                      </span>
                    )}
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {problem.hints.map((hintText, idx) => {
                      const isUnlocked = unlockedHints.includes(idx)
                      const isNextToUnlock = idx === 0 || unlockedHints.includes(idx - 1)

                      if (isUnlocked) {
                        return (
                          <div
                            key={idx}
                            style={{
                              background: 'rgba(240,86,47,0.06)',
                              border: '1px solid rgba(240,86,47,0.25)',
                              borderRadius: '8px',
                              padding: '12px 16px',
                            }}
                          >
                            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', fontWeight: 700, color: 'var(--color-accent)', marginBottom: '4px' }}>
                              💡 Hint {idx + 1}
                            </div>
                            <div style={{ fontFamily: 'var(--font-body)', fontSize: '0.88rem', color: '#e2e8f0', lineHeight: 1.6 }}>
                              {hintText}
                            </div>
                          </div>
                        )
                      }

                      if (isNextToUnlock) {
                        return (
                          <button
                            key={idx}
                            onClick={() => setUnlockedHints(prev => [...prev, idx])}
                            style={{
                              background: 'rgba(255,255,255,0.03)',
                              border: '1px dashed rgba(240,86,47,0.3)',
                              borderRadius: '8px',
                              padding: '12px 16px',
                              textAlign: 'left',
                              color: 'var(--color-accent)',
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              transition: 'all 0.15s',
                            }}
                            onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(240,86,47,0.08)'}
                            onMouseLeave={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.03)'}
                          >
                            <span style={{ fontFamily: 'var(--font-display)', fontSize: '0.86rem', fontWeight: 600 }}>
                              🔓 Reveal Hint {idx + 1}
                            </span>
                            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--color-muted)' }}>
                              Click to view
                            </span>
                          </button>
                        )
                      }

                      return (
                        <div
                          key={idx}
                          style={{
                            background: 'rgba(255,255,255,0.015)',
                            border: '1px solid rgba(255,255,255,0.04)',
                            borderRadius: '8px',
                            padding: '10px 16px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            color: 'rgba(148,163,184,0.4)',
                          }}
                        >
                          <span style={{ fontFamily: 'var(--font-display)', fontSize: '0.84rem' }}>
                            🔒 Hint {idx + 1}
                          </span>
                          <span style={{ fontFamily: 'var(--font-mono)', fontSize: '10.5px' }}>
                            Locked (unlock Hint {idx} first)
                          </span>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )}
            </>
          )}

          {/* TAB 2: EDITORIAL */}
          {activeTab === 'editorial' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div>
                <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.35rem', fontWeight: 800, color: '#f8fafc', margin: '0 0 6px' }}>
                  Editorial & Approach Analysis 📖
                </h2>
                <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.88rem', color: 'var(--color-muted)', margin: 0 }}>
                  Curated algorithmic analysis, complexity breakdown, and formal solution walkthrough.
                </p>
              </div>

              {problem.editorial ? (
                <>
                  {/* Intuition & Approach */}
                  {problem.editorial.approach && (
                    <div style={{
                      background: 'rgba(15,23,42,0.6)', border: '1px solid rgba(255,255,255,0.08)',
                      borderRadius: '10px', padding: '18px 20px',
                    }}>
                      <div style={{ fontFamily: 'var(--font-display)', fontSize: '0.95rem', fontWeight: 700, color: 'var(--color-accent)', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <span>💡</span> Intuition & Approach
                      </div>
                      <div style={{ fontFamily: 'var(--font-body)', fontSize: '0.9rem', color: '#cbd5e1', lineHeight: 1.7, whiteSpace: 'pre-line' }}>
                        {problem.editorial.approach}
                      </div>
                    </div>
                  )}

                  {/* Algorithm Steps */}
                  {Array.isArray(problem.editorial.algorithm) && problem.editorial.algorithm.length > 0 && (
                    <div style={{
                      background: 'rgba(15,23,42,0.6)', border: '1px solid rgba(255,255,255,0.08)',
                      borderRadius: '10px', padding: '18px 20px',
                    }}>
                      <div style={{ fontFamily: 'var(--font-display)', fontSize: '0.95rem', fontWeight: 700, color: 'var(--cc-syn-type)', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <span>⚙️</span> Algorithm Steps
                      </div>
                      <ol style={{ margin: 0, paddingLeft: '20px', fontFamily: 'var(--font-body)', fontSize: '0.88rem', color: '#cbd5e1', lineHeight: 1.8 }}>
                        {problem.editorial.algorithm.map((step, sIdx) => (
                          <li key={sIdx} style={{ marginBottom: '6px' }}>
                            {step}
                          </li>
                        ))}
                      </ol>
                    </div>
                  )}

                  {/* Complexity Analysis */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                    <div style={{
                      background: 'rgba(74,222,128,0.05)', border: '1px solid rgba(74,222,128,0.2)',
                      borderRadius: '10px', padding: '16px',
                    }}>
                      <div style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', textTransform: 'uppercase', color: 'var(--cc-pass)', fontWeight: 700, marginBottom: '4px' }}>
                        Time Complexity
                      </div>
                      <div style={{ fontFamily: 'var(--font-mono)', fontSize: '1.05rem', fontWeight: 700, color: '#f8fafc' }}>
                        {problem.editorial.timeComplexity || 'O(N)'}
                      </div>
                    </div>
                    <div style={{
                      background: 'rgba(240,86,47,0.05)', border: '1px solid rgba(240,86,47,0.2)',
                      borderRadius: '10px', padding: '16px',
                    }}>
                      <div style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', textTransform: 'uppercase', color: 'var(--cc-signal)', fontWeight: 700, marginBottom: '4px' }}>
                        Space Complexity
                      </div>
                      <div style={{ fontFamily: 'var(--font-mono)', fontSize: '1.05rem', fontWeight: 700, color: '#f8fafc' }}>
                        {problem.editorial.spaceComplexity || 'O(1)'}
                      </div>
                    </div>
                  </div>

                  {/* Example Walkthrough */}
                  {problem.editorial.exampleWalkthrough && (
                    <div style={{
                      background: 'rgba(15,23,42,0.6)', border: '1px solid rgba(255,255,255,0.08)',
                      borderRadius: '10px', padding: '18px 20px',
                    }}>
                      <div style={{ fontFamily: 'var(--font-display)', fontSize: '0.95rem', fontWeight: 700, color: 'var(--cc-warn)', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <span>🔍</span> Example Walkthrough
                      </div>
                      <div style={{ fontFamily: 'var(--font-body)', fontSize: '0.88rem', color: '#cbd5e1', lineHeight: 1.7, whiteSpace: 'pre-line' }}>
                        {problem.editorial.exampleWalkthrough}
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <div style={{
                  padding: '48px 20px', textAlign: 'center',
                  background: 'rgba(255,255,255,0.02)', borderRadius: '12px',
                  border: '1px solid rgba(255,255,255,0.06)',
                }}>
                  <span style={{ fontSize: '32px', display: 'block', marginBottom: '12px' }}>📖</span>
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.05rem', fontWeight: 600, color: '#f8fafc', marginBottom: '6px' }}>
                    Editorial In Preparation
                  </div>
                  <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.85rem', color: 'var(--color-muted)', margin: '0 auto', maxWidth: '380px' }}>
                    An official curriculum editorial for this challenge is currently being authored. Check the Hints section in the Description tab for guidance!
                  </p>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: SUBMISSIONS */}
          {activeTab === 'submissions' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem', fontWeight: 700, color: '#f8fafc', margin: 0 }}>
                  My Submissions 📝
                </h2>
                <button
                  onClick={() => problem?.id && loadSubmissionsForProblem(problem.id)}
                  style={{
                    background: 'transparent', border: '1px solid rgba(255,255,255,0.1)',
                    color: '#94a3b8', borderRadius: '6px', padding: '4px 10px',
                    fontFamily: 'var(--font-mono)', fontSize: '11px', cursor: 'pointer',
                  }}
                >
                  ↻ Refresh
                </button>
              </div>

              {loadingSubmissions ? (
                <div style={{ padding: '36px', textAlign: 'center', color: 'var(--color-muted)', fontFamily: 'var(--font-mono)', fontSize: '12px' }}>
                  Loading submission history...
                </div>
              ) : problemSubmissions.length === 0 ? (
                <div style={{
                  padding: '40px 20px', textAlign: 'center',
                  background: 'rgba(255,255,255,0.02)', borderRadius: '10px',
                  border: '1px solid rgba(255,255,255,0.06)',
                }}>
                  <span style={{ fontSize: '28px', display: 'block', marginBottom: '8px' }}>📝</span>
                  <div style={{ color: '#f8fafc', fontFamily: 'var(--font-display)', fontWeight: 600, marginBottom: '4px' }}>
                    No Submissions Yet
                  </div>
                  <p style={{ color: 'var(--color-muted)', fontSize: '0.84rem', margin: 0 }}>
                    Write your solution and click <strong>Submit Solution</strong> to test against hidden test cases and record your submission.
                  </p>
                </div>
              ) : (
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.82rem' }}>
                    <thead>
                      <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.08)', color: 'var(--color-muted)', fontFamily: 'var(--font-mono)', fontSize: '10.5px', textTransform: 'uppercase' }}>
                        <th style={{ padding: '8px 10px', textAlign: 'left' }}>Status</th>
                        <th style={{ padding: '8px 10px', textAlign: 'left' }}>Lang</th>
                        <th style={{ padding: '8px 10px', textAlign: 'left' }}>Runtime</th>
                        <th style={{ padding: '8px 10px', textAlign: 'right' }}>Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {problemSubmissions.map((sub: any) => {
                        const isAc = sub.status === 'ACCEPTED'
                        const stColor = isAc ? 'var(--color-green)' : 'var(--cc-fail)'
                        const stBg = isAc ? 'rgba(74,222,128,0.1)' : 'rgba(239,68,68,0.1)'

                        return (
                          <tr key={sub.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                            <td style={{ padding: '10px 10px' }}>
                              <span style={{
                                fontFamily: 'var(--font-mono)', fontSize: '11px', fontWeight: 600,
                                padding: '2px 8px', borderRadius: '4px',
                                color: stColor, background: stBg,
                              }}>
                                {sub.status}
                              </span>
                            </td>
                            <td style={{ padding: '10px 10px', fontFamily: 'var(--font-mono)', color: '#cbd5e1' }}>
                              {sub.language}
                            </td>
                            <td style={{ padding: '10px 10px', fontFamily: 'var(--font-mono)', color: 'var(--color-muted)' }}>
                              {sub.runtime !== null && sub.runtime !== undefined ? `${sub.runtime} ms` : '—'}
                            </td>
                            <td style={{ padding: '10px 10px', textAlign: 'right', fontFamily: 'var(--font-mono)', color: 'var(--color-muted)', fontSize: '10.5px' }}>
                              {sub.createdAt ? new Date(sub.createdAt).toLocaleDateString() : '—'}
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Panel — Code Editor IDE */}
        <div style={{ background: 'var(--cc-editor)', display: 'flex', flexDirection: 'column' }}>
          {/* Editor Header / Language Switcher & Controls */}
          <div style={{
            padding: '10px 18px', background: 'var(--cc-editor-raised)',
            borderBottom: '1px solid var(--cc-editor-line)', display: 'flex',
            alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--cc-editor-dim)', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 600 }}>
                Language:
              </span>
              <select
                value={language}
                onChange={(e) => handleLanguageChange(e.target.value)}
                style={{
                  background: 'var(--cc-editor)', border: '1px solid var(--cc-editor-line)',
                  color: 'var(--cc-editor-fg)', borderRadius: '4px', padding: '6px 12px',
                  fontFamily: 'var(--font-mono)', fontSize: '0.82rem', outline: 'none', cursor: 'pointer',
                }}
              >
                <option value="cpp">C++ 17 (GCC 9.2)</option>
                <option value="python">Python 3 (3.8.1)</option>
                <option value="java">Java 21 (OpenJDK)</option>
                <option value="javascript">JavaScript (Node.js 18)</option>
              </select>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
              <span style={{
                fontFamily: 'var(--font-mono)', fontSize: '11px', color: isSubmitting || isRunning ? 'var(--cc-signal)' : 'var(--cc-editor-dim)',
                display: 'flex', alignItems: 'center', gap: '6px'
              }}>
                <span className={isSubmitting || isRunning ? 'ide-spin' : ''} style={{
                  width: '7px', height: '7px', borderRadius: '50%',
                  background: isSubmitting || isRunning ? 'var(--cc-signal)' : 'var(--cc-pass)',
                  display: 'inline-block'
                }}></span>
                {isSubmitting ? 'Evaluating...' : isRunning ? 'Compiling...' : 'Ready'}
              </span>

              <button
                onClick={() => {
                  const s = problem.starterCode[language] || ''
                  setCode(s)
                  setCodeByLang(prev => ({ ...prev, [language]: s }))
                }}
                style={{
                  background: 'transparent', border: '1px solid rgba(255,255,255,0.08)',
                  color: '#94a3b8', borderRadius: '6px', padding: '5px 12px',
                  fontFamily: 'var(--font-mono)', fontSize: '11px', cursor: 'pointer',
                  display: 'flex', alignItems: 'center', gap: '5px',
                  transition: 'color 0.15s, border-color 0.15s',
                }}
                onMouseEnter={(e) => { e.currentTarget.style.color = '#f8fafc'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.2)' }}
                onMouseLeave={(e) => { e.currentTarget.style.color = '#94a3b8'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)' }}
              >
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M23 4v6h-6M1 20v-6h6"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/></svg>
                Reset Template
              </button>
            </div>
          </div>

          {/* Code Textarea Canvas */}
          <div style={{ flex: 1, position: 'relative', display: 'flex' }}>
            <textarea
              value={code}
              onChange={(e) => handleCodeChange(e.target.value)}
              onFocus={() => setIsFocused(true)}
              onBlur={() => setIsFocused(false)}
              spellCheck={false}
              aria-label="Code Editor"
              style={{
                width: '100%', height: '100%', minHeight: '380px',
                background: '#04070d', color: '#e2e8f0',
                fontFamily: 'var(--font-mono)', fontSize: '13.5px', lineHeight: '1.7',
                padding: '18px 22px', border: 'none', outline: 'none', resize: 'none',
                boxShadow: isFocused ? 'inset 0 0 0 1px rgba(240,86,47,0.25)' : 'none',
                transition: 'box-shadow 0.2s',
              }}
            />
          </div>

          {/* Custom Test Case Input Area */}
          {showInput && (
            <div className="ide-fade-in" style={{ padding: '14px 20px', borderTop: '1px solid var(--cc-editor-line)', background: 'var(--cc-editor-raised)' }}>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: '#94a3b8', marginBottom: '6px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '6px' }}>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="4 17 10 11 4 5"/><line x1="12" y1="19" x2="20" y2="19"/></svg>
                Custom Test Input (stdin):
              </div>
              <textarea
                value={customInput}
                onChange={(e) => setCustomInput(e.target.value)}
                placeholder="nums = [2,7,11,15], target = 9"
                style={{
                  width: '100%', height: '64px', background: '#04070d',
                  border: '1px solid rgba(255,255,255,0.1)', borderRadius: '6px',
                  color: '#e2e8f0', fontFamily: 'var(--font-mono)', fontSize: '12px',
                  padding: '10px 12px', outline: 'none', resize: 'none',
                }}
              />
            </div>
          )}

          {/* Output Result Console & Evaluation Cards */}
          {output && (
            <div className={`ide-fade-in ${output.status === 'wrong_answer' || output.status === 'error' ? 'ide-shake' : ''}`} style={{
              padding: '16px 22px',
              borderTop: '1px solid rgba(255,255,255,0.08)',
              background: output.status === 'accepted' ? 'rgba(34, 197, 94, 0.05)' :
                          output.status === 'wrong_answer' || output.status === 'error' || output.status === 'runtime_error' ? 'rgba(239, 68, 68, 0.05)' :
                          output.status === 'compilation_error' || output.status === 'time_limit_exceeded' || output.status === 'unconfigured' ? 'rgba(245, 158, 11, 0.05)' :
                          'rgba(15, 23, 42, 0.8)',
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px', flexWrap: 'wrap', gap: '8px' }}>
                {/* Status Badge & Mode Tag */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                  {output.isRun !== undefined && (
                    <span style={{
                      fontFamily: 'var(--font-mono)', fontSize: '11px', fontWeight: 600,
                      color: output.isRun ? 'var(--cc-signal)' : 'var(--cc-syn-type)',
                      background: output.isRun ? 'rgba(240,86,47,0.1)' : 'rgba(218,186,105,0.1)',
                      border: `1px solid ${output.isRun ? 'rgba(240,86,47,0.25)' : 'rgba(218,186,105,0.25)'}`,
                      padding: '2px 8px', borderRadius: '4px'
                    }}>
                      {output.isRun ? 'Run (Sample Cases)' : 'Submit Solution'}
                    </span>
                  )}

                  {output.status === 'running' && (
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: '13px', fontWeight: 700, color: 'var(--cc-signal)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <svg className="ide-spin" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>
                      {isRunning ? 'Running Sample Cases...' : 'Evaluating Submission...'}
                    </span>
                  )}

                  {output.status === 'accepted' && (
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: '13px', fontWeight: 700, color: 'var(--cc-pass)', background: 'rgba(74,222,128,0.12)', border: '1px solid rgba(74,222,128,0.3)', padding: '3px 10px', borderRadius: '6px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><polyline points="20 6 9 17 4 12"/></svg>
                      {output.isRun ? 'Sample Cases Passed' : 'Accepted'}
                    </span>
                  )}

                  {output.status === 'wrong_answer' && (
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: '13px', fontWeight: 700, color: 'var(--cc-fail)', background: 'rgba(248,113,113,0.12)', border: '1px solid rgba(248,113,113,0.3)', padding: '3px 10px', borderRadius: '6px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                      Wrong Answer
                    </span>
                  )}

                  {output.status === 'compilation_error' && (
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: '13px', fontWeight: 700, color: '#fbbf24', background: 'rgba(251,191,36,0.12)', border: '1px solid rgba(251,191,36,0.3)', padding: '3px 10px', borderRadius: '6px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
                      Compilation Error
                    </span>
                  )}

                  {output.status === 'runtime_error' && (
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: '13px', fontWeight: 700, color: 'var(--cc-fail)', background: 'rgba(248,113,113,0.12)', border: '1px solid rgba(248,113,113,0.3)', padding: '3px 10px', borderRadius: '6px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
                      Runtime Error
                    </span>
                  )}

                  {output.status === 'time_limit_exceeded' && (
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: '13px', fontWeight: 700, color: '#fbbf24', background: 'rgba(251,191,36,0.12)', border: '1px solid rgba(251,191,36,0.3)', padding: '3px 10px', borderRadius: '6px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                      Time Limit Exceeded
                    </span>
                  )}

                  {output.status === 'memory_limit_exceeded' && (
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: '13px', fontWeight: 700, color: 'var(--cc-warn)', background: 'rgba(251,146,60,0.12)', border: '1px solid rgba(251,146,60,0.3)', padding: '3px 10px', borderRadius: '6px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><rect x="2" y="2" width="20" height="20" rx="2" ry="2"/><line x1="7" y1="2" x2="7" y2="22"/><line x1="17" y1="2" x2="17" y2="22"/></svg>
                      Memory Limit Exceeded
                    </span>
                  )}

                  {output.status === 'unconfigured' && (
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: '13px', fontWeight: 700, color: '#fbbf24', background: 'rgba(251,191,36,0.12)', border: '1px solid rgba(251,191,36,0.3)', padding: '3px 10px', borderRadius: '6px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>
                      Execution Service Unconfigured
                    </span>
                  )}

                  {output.status === 'error' && (
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: '13px', fontWeight: 700, color: 'var(--cc-fail)', background: 'rgba(248,113,113,0.12)', border: '1px solid rgba(248,113,113,0.3)', padding: '3px 10px', borderRadius: '6px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>
                      Error
                    </span>
                  )}
                </div>

                {/* Metrics Pills (Runtime & Memory) */}
                {(output.runtime || output.memory) && (
                  <div style={{ display: 'flex', gap: '12px' }}>
                    {output.runtime && (
                      <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: '#94a3b8', background: 'rgba(255,255,255,0.04)', padding: '2px 8px', borderRadius: '4px', border: '1px solid rgba(255,255,255,0.06)' }}>
                        ⚡ Runtime: <strong style={{ color: '#f8fafc' }}>{output.runtime}</strong>
                      </span>
                    )}
                    {output.memory && (
                      <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: '#94a3b8', background: 'rgba(255,255,255,0.04)', padding: '2px 8px', borderRadius: '4px', border: '1px solid rgba(255,255,255,0.06)' }}>
                        💾 Memory: <strong style={{ color: '#f8fafc' }}>{output.memory}</strong>
                      </span>
                    )}
                  </div>
                )}
              </div>

              {/* Test Case Progress Bar (Only when pass/total count exists) */}
              {output.passedTestCases !== undefined && output.totalTestCases !== undefined && output.totalTestCases > 0 && (
                <div style={{ margin: '12px 0 10px 0' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', fontFamily: 'var(--font-mono)', color: '#94a3b8', marginBottom: '6px' }}>
                    <span>{output.isRun ? 'Sample Cases Passed' : 'Test Cases Passed'}</span>
                    <strong style={{ color: output.status === 'accepted' ? 'var(--cc-pass)' : 'var(--cc-fail)' }}>
                      {output.passedTestCases} / {output.totalTestCases} ({Math.round((output.passedTestCases / output.totalTestCases) * 100)}%)
                    </strong>
                  </div>
                  <div style={{ width: '100%', height: '6px', background: 'rgba(255,255,255,0.08)', borderRadius: '3px', overflow: 'hidden' }}>
                    <div style={{
                      width: `${Math.round((output.passedTestCases / output.totalTestCases) * 100)}%`,
                      height: '100%',
                      background: output.status === 'accepted' ? 'linear-gradient(90deg, var(--cc-pass), var(--cc-pass))' : 'linear-gradient(90deg, #ef4444, var(--cc-fail))',
                      borderRadius: '3px',
                      transition: 'width 0.4s ease-out',
                    }}></div>
                  </div>
                </div>
              )}

              {/* Sample Test Cases Explorer (for Run Code results) */}
              {output.isRun && output.sampleCases && output.sampleCases.length > 0 && (
                <div style={{ marginTop: '14px', marginBottom: '14px' }}>
                  {/* Case Selector Tabs */}
                  <div style={{ display: 'flex', gap: '8px', marginBottom: '10px', flexWrap: 'wrap' }}>
                    {output.sampleCases.map((sc, idx) => {
                      const isSelected = (selectedSampleIndex === idx);
                      const isPassed = sc.status === 'ACCEPTED';
                      return (
                        <button
                          key={idx}
                          onClick={() => setSelectedSampleIndex(idx)}
                          style={{
                            background: isSelected ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,0.03)',
                            border: `1px solid ${isSelected ? (isPassed ? 'var(--cc-pass)' : 'var(--cc-fail)') : 'rgba(255,255,255,0.1)'}`,
                            borderRadius: '6px',
                            padding: '5px 12px',
                            color: isSelected ? '#f8fafc' : '#94a3b8',
                            fontFamily: 'var(--font-mono)',
                            fontSize: '12px',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px',
                            transition: 'all 0.15s ease'
                          }}
                        >
                          <span style={{
                            width: '6px',
                            height: '6px',
                            borderRadius: '50%',
                            background: isPassed ? 'var(--cc-pass)' : 'var(--cc-fail)'
                          }}></span>
                          Case {sc.caseNumber}
                        </button>
                      );
                    })}
                  </div>

                  {/* Selected Sample Case Content */}
                  {output.sampleCases[selectedSampleIndex] && (() => {
                    const currentCase = output.sampleCases[selectedSampleIndex];
                    return (
                      <div style={{
                        background: 'rgba(0,0,0,0.3)',
                        border: '1px solid rgba(255,255,255,0.06)',
                        borderRadius: '8px',
                        padding: '14px',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '10px'
                      }}>
                        {/* Input */}
                        <div>
                          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: '#94a3b8', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                            Input
                          </div>
                          <pre style={{
                            background: '#04070d',
                            padding: '8px 12px',
                            borderRadius: '5px',
                            border: '1px solid rgba(255,255,255,0.05)',
                            color: '#e2e8f0',
                            fontFamily: 'var(--font-mono)',
                            fontSize: '12px',
                            margin: 0,
                            whiteSpace: 'pre-wrap'
                          }}>{currentCase.input}</pre>
                        </div>

                        {/* Actual Output */}
                        <div>
                          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: '#94a3b8', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                            Actual Output
                          </div>
                          <pre style={{
                            background: '#04070d',
                            padding: '8px 12px',
                            borderRadius: '5px',
                            border: '1px solid rgba(255,255,255,0.05)',
                            color: currentCase.status === 'ACCEPTED' ? 'var(--cc-pass)' : 'var(--cc-fail)',
                            fontFamily: 'var(--font-mono)',
                            fontSize: '12px',
                            margin: 0,
                            whiteSpace: 'pre-wrap'
                          }}>{currentCase.actualOutput !== null && currentCase.actualOutput !== undefined && currentCase.actualOutput !== '' ? currentCase.actualOutput : '(no output)'}</pre>
                        </div>

                        {/* Expected Output */}
                        <div>
                          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: '#94a3b8', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                            Expected Output
                          </div>
                          <pre style={{
                            background: '#04070d',
                            padding: '8px 12px',
                            borderRadius: '5px',
                            border: '1px solid rgba(255,255,255,0.05)',
                            color: '#cbd5e1',
                            fontFamily: 'var(--font-mono)',
                            fontSize: '12px',
                            margin: 0,
                            whiteSpace: 'pre-wrap'
                          }}>{currentCase.expectedOutput}</pre>
                        </div>

                        {/* Case Error if any */}
                        {currentCase.errorMessage && (
                          <div>
                            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--cc-fail)', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                              Error Message
                            </div>
                            <pre style={{
                              background: 'rgba(239,68,68,0.08)',
                              padding: '8px 12px',
                              borderRadius: '5px',
                              border: '1px solid rgba(239,68,68,0.2)',
                              color: '#fca5a5',
                              fontFamily: 'var(--font-mono)',
                              fontSize: '12px',
                              margin: 0,
                              whiteSpace: 'pre-wrap'
                            }}>{currentCase.errorMessage}</pre>
                          </div>
                        )}
                      </div>
                    );
                  })()}
                </div>
              )}

              {/* Detailed Message / Stack trace */}
              <pre style={{
                fontFamily: 'var(--font-mono)', fontSize: '12.5px', color: '#f8fafc',
                margin: 0, whiteSpace: 'pre-wrap', lineHeight: 1.65,
                background: 'rgba(0,0,0,0.3)', padding: '12px 14px', borderRadius: '6px',
                border: '1px solid rgba(255,255,255,0.05)',
              }}>{output.message}</pre>
            </div>
          )}

          {/* Action Footer Bar */}
          <div style={{
            padding: '12px 20px', background: 'var(--cc-editor-raised)',
            borderTop: '1px solid rgba(255,255,255,0.08)', display: 'flex',
            alignItems: 'center', justifyContent: 'space-between',
          }}>
            <button
              onClick={() => setShowInput(!showInput)}
              style={{
                background: 'transparent', border: 'none', color: '#94a3b8',
                fontFamily: 'var(--font-mono)', fontSize: '12px', cursor: 'pointer',
                display: 'flex', alignItems: 'center', gap: '6px',
                padding: '6px 10px', borderRadius: '6px',
                transition: 'color 0.15s, background 0.15s',
              }}
              onMouseEnter={(e) => { e.currentTarget.style.color = '#f8fafc'; e.currentTarget.style.background = 'rgba(255,255,255,0.04)' }}
              onMouseLeave={(e) => { e.currentTarget.style.color = '#94a3b8'; e.currentTarget.style.background = 'transparent' }}
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points={showInput ? "18 15 12 9 6 15" : "6 9 12 15 18 9"}/></svg>
              {showInput ? 'Hide Custom Input' : 'Custom Test Case'}
            </button>

            <div style={{ display: 'flex', gap: '12px' }}>
              <button
                className="ide-btn-run"
                onClick={handleRun}
                disabled={isRunning || isSubmitting}
                style={{
                  fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: '0.84rem',
                  color: '#e2e8f0', background: 'rgba(255,255,255,0.03)',
                  border: '1px solid rgba(255,255,255,0.12)', borderRadius: '7px',
                  padding: '9px 18px', cursor: isRunning || isSubmitting ? 'not-allowed' : 'pointer',
                  display: 'flex', alignItems: 'center', gap: '7px',
                  opacity: isRunning || isSubmitting ? 0.6 : 1,
                }}
              >
                <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"/></svg>
                {isRunning ? 'Running...' : 'Run Code'}
              </button>

              <button
                className="ide-btn-submit"
                onClick={handleSubmit}
                disabled={isRunning || isSubmitting}
                style={{
                  fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: '0.84rem',
                  color: 'var(--cc-signal-foreground)', background: 'var(--cc-signal)',
                  border: 'none', borderRadius: '4px', padding: '9px 22px',
                  cursor: isRunning || isSubmitting ? 'not-allowed' : 'pointer',
                  display: 'flex', alignItems: 'center', gap: '7px',
                  opacity: isSubmitting ? 0.75 : 1,
                }}
              >
                {isSubmitting ? (
                  <>
                    <svg className="ide-spin" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                      <path d="M21 12a9 9 0 1 1-6.219-8.56"/>
                    </svg>
                    Submitting...
                  </>
                ) : (
                  <>
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                      <polyline points="20 6 9 17 4 12"/>
                    </svg>
                    Submit Solution
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
