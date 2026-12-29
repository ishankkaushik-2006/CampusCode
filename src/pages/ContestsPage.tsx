import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowRight, Calendar, Clock, Trophy, Users } from 'lucide-react'
import { AppHeader } from '../components/AppHeader'
import { MOCK_CONTESTS } from '../data/mockData'
import { PageEyebrow } from '../components/ui/PlatformUI'

export function ContestsPage() {
  const navigate = useNavigate()
  const [filterTab, setFilterTab] = useState<'All' | 'Active' | 'Upcoming' | 'Past'>('All')

  const filteredContests = MOCK_CONTESTS.filter((c) => filterTab === 'All' || c.status === filterTab)

  return (
    <div className="min-h-screen bg-[var(--cc-background)] text-[var(--cc-foreground)]">
      <AppHeader activeTab="/contests" />

      <main className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        {/* Banner */}
        <div
          className="mb-8 flex flex-wrap items-end justify-between gap-6 rounded-md border border-[var(--cc-border)] bg-[var(--cc-card)] p-6 sm:p-8"
          style={{ boxShadow: '5px 5px 0 0 var(--cc-border)' }}
        >
          <div>
            <div className="mb-3">
              <PageEyebrow>Competitive Programming</PageEyebrow>
            </div>
            <h1 className="font-cc-display text-3xl font-semibold tracking-tight text-[var(--cc-foreground)]">
              Coding Contests
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-[var(--cc-muted-foreground)]">
              Test your speed, accuracy, and algorithmic problem-solving in timed college rounds.
            </p>
          </div>

          <div className="flex flex-wrap gap-1 rounded-sm border border-[var(--cc-border)] bg-[var(--cc-surface)] p-1">
            {(['All', 'Active', 'Upcoming', 'Past'] as const).map((tab) => {
              const active = filterTab === tab
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setFilterTab(tab)}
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

        {/* Contests Grid */}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filteredContests.map((contest) => {
            const isLive = contest.status === 'Active'
            const isUp = contest.status === 'Upcoming'

            return (
              <article
                key={contest.id}
                className="flex flex-col rounded-md border bg-[var(--cc-card)] p-6 transition-transform duration-150 hover:-translate-y-0.5"
                style={{
                  borderColor: isLive ? 'var(--cc-ink)' : 'var(--cc-border)',
                  boxShadow: isLive ? '5px 5px 0 0 var(--cc-signal)' : 'none',
                }}
              >
                <div className="mb-4 flex items-center justify-between gap-2">
                  <span
                    className="inline-flex items-center gap-1.5 rounded-sm border px-2 py-0.5 font-cc-mono text-[10.5px] font-semibold uppercase tracking-[0.08em]"
                    style={{
                      color: isLive
                        ? 'var(--cc-signal-foreground)'
                        : isUp
                          ? 'var(--cc-foreground)'
                          : 'var(--cc-muted-foreground)',
                      background: isLive
                        ? 'var(--cc-signal)'
                        : isUp
                          ? 'var(--cc-surface)'
                          : 'var(--cc-background)',
                      borderColor: isLive ? 'var(--cc-signal)' : 'var(--cc-border)',
                    }}
                  >
                    {isLive ? (
                      <span className="size-1.5 rounded-full bg-[var(--cc-signal-foreground)]" />
                    ) : isUp ? (
                      <Calendar className="size-3" />
                    ) : null}
                    {isLive ? 'Live Now' : isUp ? 'Upcoming' : 'Completed'}
                  </span>
                  <span className="inline-flex items-center gap-1 font-cc-mono text-xs text-[var(--cc-muted-foreground)]">
                    <Clock className="size-3.5" />
                    {contest.duration}
                  </span>
                </div>

                <h2 className="font-cc-display text-xl font-semibold leading-snug tracking-tight text-[var(--cc-foreground)]">
                  {contest.title}
                </h2>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-[var(--cc-muted-foreground)]">
                  {contest.description}
                </p>

                <dl className="my-5 grid grid-cols-2 gap-3 border-y border-dashed border-[var(--cc-border-strong)] py-3.5 font-cc-mono text-xs">
                  <div>
                    <dt className="text-[10.5px] uppercase tracking-wider text-[var(--cc-muted-foreground)]">
                      Problems
                    </dt>
                    <dd className="mt-0.5 flex items-center gap-1 font-semibold text-[var(--cc-foreground)]">
                      <Trophy className="size-3.5 text-[var(--cc-signal-ink)]" />
                      {contest.problemsCount}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[10.5px] uppercase tracking-wider text-[var(--cc-muted-foreground)]">
                      Registered
                    </dt>
                    <dd className="mt-0.5 flex items-center gap-1 font-semibold text-[var(--cc-foreground)]">
                      <Users className="size-3.5 text-[var(--cc-muted-foreground)]" />
                      {contest.participantsCount}
                    </dd>
                  </div>
                </dl>

                <button
                  type="button"
                  onClick={() => navigate(`/contests/${contest.id}`)}
                  className={isLive ? 'btn btn-signal w-full' : 'btn btn-primary w-full'}
                >
                  <span>
                    {isLive ? 'Enter Contest Room' : isUp ? 'View Details' : 'View Problems & Standings'}
                  </span>
                  <ArrowRight className="size-4" />
                </button>
              </article>
            )
          })}
        </div>
      </main>
    </div>
  )
}
