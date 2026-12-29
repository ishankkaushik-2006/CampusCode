import type { CSSProperties, ReactNode } from 'react'

import { LANGUAGE_CHIPS, ROLE_BARS } from './data'
import { CountUp, Reveal } from './motion'
import { Container } from './primitives'

export interface LivePlatformStats {
  source: 'live' | 'fallback' | 'loading'
  totalProblems: number
  difficultySplit: { easy: number; medium: number; hard: number }
  totalSubmissions: number | null
  acceptanceRate: number | null
}

function StatCell({
  label,
  value,
  suffix,
  children,
}: {
  label: string
  value: string
  suffix?: string
  children: ReactNode
}) {
  return (
    <div className="flex flex-col bg-cc-background p-6 sm:p-7">
      <dt className="font-cc-mono text-xs uppercase tracking-[0.12em] text-cc-muted-foreground">
        {label}
      </dt>
      <dd className="mt-3 font-cc-display text-5xl font-semibold leading-none tracking-tight tabular-nums">
        <CountUp value={value} />
        {suffix ? <span className="text-cc-signal-ink">{suffix}</span> : null}
      </dd>
      <div className="mt-7 flex grow flex-col justify-end">{children}</div>
    </div>
  )
}

export function Stats({ stats }: { stats: LivePlatformStats }) {
  const { source, totalProblems, difficultySplit, totalSubmissions, acceptanceRate } = stats
  const problemValue = source === 'loading' ? '—' : totalProblems.toLocaleString('en-US')
  const submissionsValue =
    source === 'live' && totalSubmissions !== null
      ? totalSubmissions.toLocaleString('en-US')
      : '—'
  const acceptancePct = source === 'live' && acceptanceRate !== null ? acceptanceRate : null

  return (
    <section aria-labelledby="stats-title" className="border-b border-cc-border bg-cc-surface">
      <Container className="py-14 sm:py-16">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h2 id="stats-title" className="font-cc-display text-xl font-semibold tracking-tight">
            The platform, at a glance
          </h2>
          <p className="font-cc-mono text-xs text-cc-muted-foreground">
            {source === 'live'
              ? 'Live data from CampusCode API'
              : source === 'loading'
                ? 'Syncing live problem library…'
                : 'Built on Judge0, PostgreSQL & Prisma'}
          </p>
        </div>

        <Reveal
          as="dl"
          className="mt-8 grid gap-px overflow-hidden rounded-md border border-cc-border bg-cc-border sm:grid-cols-2 lg:grid-cols-4"
        >
          <StatCell
            label={source === 'live' ? 'Published problems' : 'Seeded problems'}
            value={problemValue}
          >
            <div
              className="flex h-2 overflow-hidden rounded-xs bg-cc-ink/10"
              role="img"
              aria-label={`Difficulty split: ${difficultySplit.easy}% easy, ${difficultySplit.medium}% medium, ${difficultySplit.hard}% hard`}
            >
              <span
                className="cc-grow-x bg-cc-pass"
                style={{ width: `${difficultySplit.easy}%` }}
              />
              <span
                className="cc-grow-x bg-cc-signal [--grow-delay:120ms]"
                style={{ width: `${difficultySplit.medium}%` }}
              />
              <span
                className="cc-grow-x bg-cc-ink [--grow-delay:240ms]"
                style={{ width: `${difficultySplit.hard}%` }}
              />
            </div>
            <ul className="mt-3 flex justify-between font-cc-mono text-[11px] text-cc-muted-foreground">
              <li>Easy {difficultySplit.easy}%</li>
              <li>Med {difficultySplit.medium}%</li>
              <li>Hard {difficultySplit.hard}%</li>
            </ul>
          </StatCell>

          <StatCell label="Judge0 languages" value={String(LANGUAGE_CHIPS.length)}>
            <div
              className="flex h-12 items-end gap-1.5"
              role="img"
              aria-label="Six programming languages supported by Judge0"
            >
              {LANGUAGE_CHIPS.map((lang, i) => (
                <span
                  key={lang}
                  title={lang}
                  className={
                    i === LANGUAGE_CHIPS.length - 1
                      ? 'cc-grow-y flex-1 bg-cc-signal'
                      : 'cc-grow-y flex-1 bg-cc-ink/25'
                  }
                  style={
                    {
                      height: `${52 + i * 9}%`,
                      '--grow-delay': `${i * 55}ms`,
                    } as CSSProperties
                  }
                />
              ))}
            </div>
            <p className="mt-3 font-cc-mono text-[11px] text-cc-muted-foreground">
              C · C++ · Java · Python · JS · TS
            </p>
          </StatCell>

          <StatCell label="Role-based access" value={String(ROLE_BARS.length)}>
            <ul className="space-y-2">
              {ROLE_BARS.map((r, i) => (
                <li
                  key={r.label}
                  className="grid grid-cols-[1fr_auto] items-center gap-x-3 font-cc-mono text-[11px]"
                >
                  <span className="text-cc-muted-foreground">{r.label}</span>
                  <span className="tabular-nums text-cc-foreground">0{i + 1}</span>
                  <span className="col-span-2 h-1 bg-cc-ink/10">
                    <span
                      className="cc-grow-x block h-full bg-cc-ink"
                      style={{ width: `${100 - i * 18}%` }}
                    />
                  </span>
                </li>
              ))}
            </ul>
          </StatCell>

          <StatCell label="Recorded submissions" value={submissionsValue}>
            <div
              className="flex h-2 overflow-hidden rounded-xs text-cc-ink"
              role="img"
              aria-label={
                acceptancePct !== null
                  ? `${acceptancePct}% of recorded submissions accepted`
                  : 'Acceptance rate populates automatically from recorded submissions'
              }
            >
              {acceptancePct !== null ? (
                <>
                  <span className="cc-grow-x bg-cc-pass" style={{ width: `${acceptancePct}%` }} />
                  <span className="cc-bg-hatch flex-1" />
                </>
              ) : (
                <span className="cc-bg-hatch flex-1" />
              )}
            </div>
            <p className="mt-3 flex justify-between font-cc-mono text-[11px] text-cc-muted-foreground">
              <span>{acceptancePct !== null ? 'Acceptance rate' : 'Live Judge0 tracking'}</span>
              <span className="text-cc-foreground">
                {acceptancePct !== null ? `${acceptancePct}%` : source === 'live' ? '0 yet' : 'API offline'}
              </span>
            </p>
          </StatCell>
        </Reveal>
      </Container>
    </section>
  )
}
