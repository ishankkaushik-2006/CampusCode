import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Code2, FileCode2, X } from 'lucide-react'
import { AppHeader } from '../components/AppHeader'
import { MOCK_SUBMISSIONS, Submission } from '../data/mockData'
import { api } from '../services/api'
import { PageEyebrow, VerdictBadge } from '../components/ui/PlatformUI'

export function SubmissionsPage() {
  const [submissionsList, setSubmissionsList] = useState<Submission[]>([])
  const [selectedSub, setSelectedSub] = useState<Submission | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadBackendSubmissions() {
      setLoading(true)
      const res = await api.getSubmissions({ limit: 50 })
      if (res.success && res.data?.submissions) {
        const mapped: Submission[] = res.data.submissions.map((s: any) => {
          let statusText: any = 'Wrong Answer'
          if (s.status === 'ACCEPTED') statusText = 'Accepted'
          else if (s.status === 'WRONG_ANSWER') statusText = 'Wrong Answer'
          else if (s.status === 'COMPILATION_ERROR') statusText = 'Compilation Error'
          else if (s.status === 'RUNTIME_ERROR') statusText = 'Runtime Error'
          else if (s.status === 'TIME_LIMIT_EXCEEDED') statusText = 'Time Limit Exceeded'
          else if (s.status === 'MEMORY_LIMIT_EXCEEDED') statusText = 'Memory Limit Exceeded'
          else if (s.status === 'INTERNAL_ERROR') statusText = 'Internal Error'
          else if (s.status === 'IN_QUEUE' || s.status === 'RUNNING' || s.status === 'PENDING') statusText = 'Evaluating'

          return {
            id: s.id,
            problemId: s.problemId,
            problemTitle: s.problemTitle || s.Problem?.title || 'Problem',
            status: statusText,
            language: s.language || 'CPP',
            runtime: s.runtime !== undefined && s.runtime !== null ? `${s.runtime} ms` : '—',
            memory: s.memory !== undefined && s.memory !== null ? `${s.memory} MB` : '—',
            submittedAt: s.createdAt ? new Date(s.createdAt).toLocaleString() : 'Just now',
            code: s.sourceCode || '',
          }
        })
        setSubmissionsList(mapped)
      } else {
        setSubmissionsList(MOCK_SUBMISSIONS)
      }
      setLoading(false)
    }

    loadBackendSubmissions()
  }, [])

  const handleViewCode = async (sub: Submission) => {
    if (sub.code) {
      setSelectedSub(sub)
      return
    }
    setSelectedSub({ ...sub, code: 'Fetching submission source code...' })
    const res = await api.getSubmission(sub.id)
    if (res.success && res.data?.submission?.sourceCode) {
      setSelectedSub({ ...sub, code: res.data.submission.sourceCode })
    } else {
      setSelectedSub({ ...sub, code: '// Source code could not be loaded.' })
    }
  }

  return (
    <div className="min-h-screen bg-[var(--cc-background)] text-[var(--cc-foreground)]">
      <AppHeader activeTab="/submissions" />

      <main className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        {/* Header Banner */}
        <div
          className="mb-8 rounded-md border border-[var(--cc-border)] bg-[var(--cc-card)] p-6 sm:p-8"
          style={{ boxShadow: '5px 5px 0 0 var(--cc-border)' }}
        >
          <div className="mb-3">
            <PageEyebrow>Evaluation Log</PageEyebrow>
          </div>
          <h1 className="font-cc-display text-3xl font-semibold tracking-tight text-[var(--cc-foreground)]">
            Submissions History
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--cc-muted-foreground)]">
            Track all your code submissions, execution runtimes, memory footprints, and Judge0
            evaluation verdicts.
          </p>
        </div>

        {/* Table */}
        <div className="overflow-hidden rounded-md border border-[var(--cc-border)] bg-[var(--cc-card)]">
          <div className="overflow-x-auto">
            <table className="sub-table">
              <thead>
                <tr>
                  <th>Status</th>
                  <th>Problem</th>
                  <th>Language</th>
                  <th>Runtime</th>
                  <th>Memory</th>
                  <th>Submitted At</th>
                  <th style={{ textAlign: 'right' }}>Code</th>
                </tr>
              </thead>
              <tbody>
                {submissionsList.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-14 text-center">
                      <FileCode2 className="mx-auto mb-3 size-8 text-[var(--cc-muted-foreground)]" strokeWidth={1.5} />
                      <div className="font-cc-display text-lg font-semibold text-[var(--cc-foreground)]">
                        {loading ? 'Loading submissions…' : 'No submissions found'}
                      </div>
                      <p className="mt-1 text-sm text-[var(--cc-muted-foreground)]">
                        {loading
                          ? 'Fetching your submission records from the server…'
                          : 'Pick a problem and submit a solution to start building your history.'}
                      </p>
                      {!loading && (
                        <Link to="/problems" className="btn btn-primary mt-5">
                          Browse Problems <ArrowRight className="size-4" />
                        </Link>
                      )}
                    </td>
                  </tr>
                ) : (
                  submissionsList.map((sub) => (
                    <tr key={sub.id}>
                      <td><VerdictBadge status={sub.status} /></td>
                      <td>
                        <Link
                          to={`/problems/${sub.problemId}`}
                          className="font-semibold text-[var(--cc-foreground)] hover:text-[var(--cc-signal-ink)]"
                        >
                          {sub.problemTitle}
                        </Link>
                      </td>
                      <td className="font-cc-mono text-xs">{sub.language}</td>
                      <td className="font-cc-mono text-xs text-[var(--cc-muted-foreground)]">{sub.runtime}</td>
                      <td className="font-cc-mono text-xs text-[var(--cc-muted-foreground)]">{sub.memory}</td>
                      <td className="font-cc-mono text-xs text-[var(--cc-muted-foreground)]">{sub.submittedAt}</td>
                      <td style={{ textAlign: 'right' }}>
                        <button
                          type="button"
                          onClick={() => handleViewCode(sub)}
                          className="btn btn-ghost"
                          style={{ padding: '5px 11px', fontSize: '12px' }}
                        >
                          <Code2 className="size-3.5" />
                          View Code
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Dark Editor Code Inspection Modal */}
        {selectedSub && (
          <div
            onClick={() => setSelectedSub(null)}
            className="fixed inset-0 z-50 flex items-center justify-center p-5"
            style={{
              background: 'color-mix(in oklab, var(--cc-ink) 60%, transparent)',
              backdropFilter: 'blur(4px)',
            }}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[700px] overflow-hidden rounded-md border border-[var(--cc-ink)] bg-[var(--cc-editor)]"
              style={{ boxShadow: '10px 10px 0 0 var(--cc-ink)' }}
            >
              <div className="flex items-center justify-between border-b border-[var(--cc-editor-line)] px-5 py-3.5">
                <div className="min-w-0">
                  <h3 className="truncate font-cc-display text-base font-semibold text-[var(--cc-editor-fg)]">
                    {selectedSub.problemTitle}
                  </h3>
                  <p className="mt-0.5 font-cc-mono text-[11px] text-[var(--cc-editor-dim)]">
                    {selectedSub.language} · {selectedSub.status} · {selectedSub.submittedAt}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedSub(null)}
                  aria-label="Close code modal"
                  className="inline-flex size-8 cursor-pointer items-center justify-center rounded-sm border border-[var(--cc-editor-line)] text-[var(--cc-editor-dim)] hover:text-[var(--cc-editor-fg)]"
                >
                  <X className="size-4" />
                </button>
              </div>
              <div className="p-5">
                <pre
                  className="overflow-x-auto rounded-sm border border-[var(--cc-editor-line)] bg-[var(--cc-editor-raised)] p-4 font-cc-mono text-[13px] leading-relaxed text-[var(--cc-editor-fg)]"
                  style={{ maxHeight: '380px', margin: 0 }}
                >
                  {selectedSub.code}
                </pre>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
