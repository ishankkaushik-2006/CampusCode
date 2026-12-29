import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Timer } from 'lucide-react'
import { AppHeader } from '../components/AppHeader'
import { MOCK_CONTESTS, Contest } from '../data/mockData'
import { DifficultyBadge, PageEyebrow } from '../components/ui/PlatformUI'

export function ContestDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [contest, setContest] = useState<Contest | null>(null)
  const [activeTab, setActiveTab] = useState<'problems' | 'scoreboard' | 'rules'>('problems')
  const [timeLeft, setTimeLeft] = useState(7140)

  useEffect(() => {
    const found = MOCK_CONTESTS.find((c) => c.id === id) || MOCK_CONTESTS[0]
    setContest(found)
  }, [id])

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0))
    }, 1000)
    return () => clearInterval(timer)
  }, [])

  if (!contest) return null

  const formatTimer = (seconds: number) => {
    const h = Math.floor(seconds / 3600)
    const m = Math.floor((seconds % 3600) / 60)
    const s = seconds % 60
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`
  }

  return (
    <div className="min-h-screen bg-[var(--cc-background)] text-[var(--cc-foreground)]">
      <AppHeader activeTab="/contests" />

      <main className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        {/* Banner */}
        <div
          className="mb-7 flex flex-wrap items-center justify-between gap-6 rounded-md border border-[var(--cc-ink)] bg-[var(--cc-card)] p-6 sm:p-8"
          style={{ boxShadow: '6px 6px 0 0 var(--cc-border)' }}
        >
          <div className="min-w-0 flex-1">
            <button
              type="button"
              onClick={() => navigate('/contests')}
              className="mb-3 inline-flex cursor-pointer items-center gap-1.5 font-cc-mono text-xs text-[var(--cc-signal-ink)] hover:underline"
            >
              <ArrowLeft className="size-3.5" /> Back to Contests
            </button>
            <div className="mb-2">
              <PageEyebrow>{contest.status} Round</PageEyebrow>
            </div>
            <h1 className="font-cc-display text-2xl font-semibold tracking-tight text-[var(--cc-foreground)] sm:text-3xl">
              {contest.title}
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-[var(--cc-muted-foreground)]">
              {contest.description}
            </p>
          </div>

          <div className="rounded-md border border-[var(--cc-ink)] bg-[var(--cc-ink)] px-6 py-4 text-center text-[var(--cc-ink-foreground)]">
            <div className="mb-1 flex items-center justify-center gap-1.5 font-cc-mono text-[10.5px] uppercase tracking-[0.12em] text-[var(--cc-ink-muted)]">
              <Timer className="size-3.5 text-[var(--cc-signal)]" />
              Time Remaining
            </div>
            <div className="font-cc-mono text-2xl font-semibold tabular-nums text-[var(--cc-signal)] sm:text-3xl">
              {formatTimer(timeLeft)}
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="mb-6 flex gap-1 overflow-x-auto border-b border-[var(--cc-border)]">
          {[
            { id: 'problems', label: 'Contest Problems' },
            { id: 'scoreboard', label: 'Live Scoreboard' },
            { id: 'rules', label: 'Rules & Scoring' },
          ].map((tab) => {
            const active = activeTab === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as any)}
                className="cursor-pointer whitespace-nowrap px-4 py-2.5 text-sm font-medium transition-colors"
                style={{
                  color: active ? 'var(--cc-foreground)' : 'var(--cc-muted-foreground)',
                  borderBottom: `2px solid ${active ? 'var(--cc-signal)' : 'transparent'}`,
                  marginBottom: '-1px',
                }}
              >
                {tab.label}
              </button>
            )
          })}
        </div>

        {/* Problems Tab */}
        {activeTab === 'problems' && (
          <div className="overflow-hidden rounded-md border border-[var(--cc-border)] bg-[var(--cc-card)]">
            <div className="overflow-x-auto">
              <table className="sub-table">
                <thead>
                  <tr>
                    <th style={{ width: '56px' }}>#</th>
                    <th>Title</th>
                    <th>Difficulty</th>
                    <th>Points</th>
                    <th style={{ textAlign: 'right' }}>Solve</th>
                  </tr>
                </thead>
                <tbody>
                  {contest.problems.map((prob, idx) => (
                    <tr key={prob.id}>
                      <td className="font-cc-mono text-xs font-semibold text-[var(--cc-muted-foreground)]">
                        {String.fromCharCode(65 + idx)}
                      </td>
                      <td className="font-semibold text-[var(--cc-foreground)]">{prob.title}</td>
                      <td><DifficultyBadge level={prob.difficulty} /></td>
                      <td className="font-cc-mono text-xs font-semibold text-[var(--cc-signal-ink)]">
                        {prob.points} pts
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <button
                          type="button"
                          onClick={() => navigate(`/problems/${prob.id}`)}
                          className="btn btn-signal"
                          style={{ padding: '6px 14px', fontSize: '12px' }}
                        >
                          <span>Solve</span>
                          <ArrowRight className="size-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Scoreboard Tab */}
        {activeTab === 'scoreboard' && (
          <div className="rounded-md border border-[var(--cc-border)] bg-[var(--cc-card)] p-6 sm:p-8">
            <h3 className="font-cc-display text-lg font-semibold text-[var(--cc-foreground)]">
              Live Scoreboard
            </h3>
            <p className="mt-2 font-cc-mono text-sm text-[var(--cc-muted-foreground)]">
              Leaderboard updates automatically as submissions are evaluated.
            </p>
          </div>
        )}

        {/* Rules Tab */}
        {activeTab === 'rules' && (
          <div className="rounded-md border border-[var(--cc-border)] bg-[var(--cc-card)] p-6 sm:p-8">
            <h3 className="font-cc-display text-lg font-semibold text-[var(--cc-foreground)]">
              Contest Guidelines
            </h3>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-[var(--cc-muted-foreground)]">
              <li>Submissions are evaluated automatically against hidden test cases.</li>
              <li>Each incorrect submission incurs a 10-minute penalty.</li>
              <li>Plagiarism or code sharing results in immediate disqualification.</li>
            </ul>
          </div>
        )}
      </main>
    </div>
  )
}
