import { useState } from 'react'
import { Check, Trophy } from 'lucide-react'
import { AppHeader } from '../components/AppHeader'
import { MOCK_LEADERBOARD } from '../data/mockData'
import { useAuth } from '../context/AuthContext'
import { PageEyebrow } from '../components/ui/PlatformUI'

export function LeaderboardPage() {
  const [filterCollege, setFilterCollege] = useState<'All' | 'My College'>('All')
  const { user: authUser, displayName } = useAuth()

  return (
    <div className="min-h-screen bg-[var(--cc-background)] text-[var(--cc-foreground)]">
      <AppHeader activeTab="/leaderboard" />

      <main className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        {/* Banner */}
        <div
          className="mb-8 flex flex-wrap items-end justify-between gap-6 rounded-md border border-[var(--cc-border)] bg-[var(--cc-card)] p-6 sm:p-8"
          style={{ boxShadow: '5px 5px 0 0 var(--cc-border)' }}
        >
          <div>
            <div className="mb-3">
              <PageEyebrow>Rankings</PageEyebrow>
            </div>
            <h1 className="font-cc-display text-3xl font-semibold tracking-tight text-[var(--cc-foreground)]">
              Campus Leaderboard
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-[var(--cc-muted-foreground)]">
              Recognizing consistent problem solvers across algorithms, contests, and ratings.
            </p>
          </div>

          <div className="flex gap-1 rounded-sm border border-[var(--cc-border)] bg-[var(--cc-surface)] p-1">
            {(['All', 'My College'] as const).map((tab) => {
              const active = filterCollege === tab
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setFilterCollege(tab)}
                  className="cursor-pointer rounded-[3px] px-3.5 py-1.5 font-cc-mono text-xs font-medium transition-colors"
                  style={{
                    background: active ? 'var(--cc-ink)' : 'transparent',
                    color: active ? 'var(--cc-ink-foreground)' : 'var(--cc-muted-foreground)',
                  }}
                >
                  {tab}
                </button>
              )
            })}
          </div>
        </div>

        {/* Top 3 Podium */}
        <div className="mb-8 grid grid-cols-1 gap-4 md:grid-cols-3">
          {[MOCK_LEADERBOARD[1], MOCK_LEADERBOARD[0], MOCK_LEADERBOARD[2]].map((user) => {
            if (!user) return null
            const isFirst = user.rank === 1

            return (
              <div
                key={user.rank}
                className="flex flex-col items-center rounded-md border p-6 text-center"
                style={{
                  background: isFirst ? 'var(--cc-ink)' : 'var(--cc-card)',
                  color: isFirst ? 'var(--cc-ink-foreground)' : 'var(--cc-foreground)',
                  borderColor: isFirst ? 'var(--cc-ink)' : 'var(--cc-border)',
                  boxShadow: isFirst ? '6px 6px 0 0 var(--cc-signal)' : 'none',
                }}
              >
                <span
                  className="mb-3 inline-flex items-center gap-1 rounded-sm px-2 py-0.5 font-cc-mono text-[10.5px] font-semibold uppercase tracking-[0.1em]"
                  style={{
                    background: isFirst ? 'var(--cc-signal)' : 'var(--cc-surface)',
                    color: isFirst ? 'var(--cc-signal-foreground)' : 'var(--cc-muted-foreground)',
                  }}
                >
                  {isFirst && <Trophy className="size-3" />}
                  Rank #{user.rank}
                </span>

                <div
                  className="flex size-14 items-center justify-center rounded-sm border font-cc-mono text-lg font-semibold"
                  style={{
                    background: isFirst ? 'var(--cc-editor-raised)' : 'var(--cc-surface)',
                    borderColor: isFirst ? 'var(--cc-editor-line)' : 'var(--cc-border)',
                    color: isFirst ? 'var(--cc-signal)' : 'var(--cc-foreground)',
                  }}
                >
                  {user.avatar}
                </div>

                <div className="mt-3 font-cc-display text-lg font-semibold">{user.name}</div>
                <div
                  className="text-xs"
                  style={{ color: isFirst ? 'var(--cc-ink-muted)' : 'var(--cc-muted-foreground)' }}
                >
                  {user.college}
                </div>
                <div
                  className="mt-3 font-cc-mono text-xl font-semibold tabular-nums"
                  style={{ color: isFirst ? 'var(--cc-signal)' : 'var(--cc-signal-ink)' }}
                >
                  {user.score} XP
                </div>
                <div
                  className="mt-1 inline-flex items-center gap-1 font-cc-mono text-[11px]"
                  style={{ color: isFirst ? 'var(--cc-pass)' : 'var(--cc-pass-ink)' }}
                >
                  <Check className="size-3.5" />
                  {user.problemsSolved} Solved
                </div>
              </div>
            )
          })}
        </div>

        {/* Full Rankings Table */}
        <div className="overflow-hidden rounded-md border border-[var(--cc-border)] bg-[var(--cc-card)]">
          <div className="overflow-x-auto">
            <table className="sub-table">
              <thead>
                <tr>
                  <th>Rank</th>
                  <th>Student</th>
                  <th>College / Institute</th>
                  <th>Problems Solved</th>
                  <th>Contest Rating</th>
                  <th style={{ textAlign: 'right' }}>Total XP</th>
                </tr>
              </thead>
              <tbody>
                {MOCK_LEADERBOARD.map((user) => {
                  const isYou = user.name.includes('(You)') || user.rank === 42
                  const studentName = isYou ? `${displayName} (You)` : user.name
                  const studentCollege = isYou && authUser?.college ? authUser.college : user.college

                  return (
                    <tr
                      key={user.rank}
                      style={{
                        background: isYou
                          ? 'color-mix(in oklab, var(--cc-signal) 10%, var(--cc-card))'
                          : undefined,
                      }}
                    >
                      <td>
                        <span
                          className="inline-flex size-6 items-center justify-center rounded-xs font-cc-mono text-xs font-semibold"
                          style={{
                            background: user.rank === 1 ? 'var(--cc-signal)' : 'transparent',
                            color: user.rank === 1 ? 'var(--cc-signal-foreground)' : 'var(--cc-muted-foreground)',
                          }}
                        >
                          {user.rank}
                        </span>
                      </td>
                      <td className="font-semibold text-[var(--cc-foreground)]">{studentName}</td>
                      <td className="text-sm text-[var(--cc-muted-foreground)]">{studentCollege}</td>
                      <td className="font-cc-mono text-xs text-[var(--cc-pass-ink)]">{user.problemsSolved}</td>
                      <td className="font-cc-mono text-xs text-[var(--cc-muted-foreground)]">{user.rating}</td>
                      <td
                        className="font-cc-mono text-xs font-semibold text-[var(--cc-signal-ink)]"
                        style={{ textAlign: 'right' }}
                      >
                        {user.score} XP
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  )
}
