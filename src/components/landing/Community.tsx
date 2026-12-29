import { ArrowUpRight, CalendarClock, FilePlus2, Flame, Users } from 'lucide-react'
import { Link } from 'react-router-dom'

import { cn } from '@/lib/utils'

import { Reveal } from './motion'
import { Container, SectionHeading } from './primitives'

const HEAT_CLASSES = [
  'bg-cc-foreground/8',
  'bg-cc-signal/30',
  'bg-cc-signal/55',
  'bg-cc-signal/80',
  'bg-cc-signal',
] as const
const WEEKS = 22

// Deterministic visual pattern illustrating the streak calendar layout (not live user stats).
function heatLevel(week: number, day: number) {
  const base = (week * 13 + day * 7 + ((week * day) % 5) * 3) % 9
  const weekend = day === 0 || day === 6 ? -2 : 0
  const ramp = week > 14 ? 1 : 0
  return Math.max(0, Math.min(4, Math.floor(base / 2) + weekend + ramp))
}

const WAYS = [
  {
    title: 'Contests that feel like events',
    body: 'Timed coding rounds designed for batches and departments to solve the same problem set together.',
  },
  {
    title: 'Rankings that reward consistency',
    body: 'Student leaderboards keep practice visible across problems solved, ratings and active streaks.',
  },
  {
    title: 'Progress you can see',
    body: 'Full submission history and verdict breakdowns help you spot weak topics and revisit solutions.',
  },
] as const

const PLATFORM_OVERVIEW_ROWS = [
  {
    index: '01',
    area: 'Practice Library',
    detail: 'Topic-tagged DSA problems with starter code',
    href: '/problems',
    cta: 'Browse',
  },
  {
    index: '02',
    area: 'Submissions',
    detail: 'Track verdicts, language, runtime and code history',
    href: '/submissions',
    cta: 'History',
  },
  {
    index: '03',
    area: 'Contests',
    detail: 'Browse active, upcoming and past coding rounds',
    href: '/contests',
    cta: 'View',
  },
  {
    index: '04',
    area: 'Leaderboard',
    detail: 'Compare problem-solving progress across peers',
    href: '/leaderboard',
    cta: 'Rankings',
  },
] as const

const FACULTY = [
  {
    icon: Users,
    title: 'Manage students',
    body: 'View student rosters, track submission activity and monitor class progress from the Teacher Portal.',
  },
  {
    icon: FilePlus2,
    title: 'Curate problems',
    body: 'Author coding problems with starter code, sample cases and hidden test cases for automated grading.',
  },
  {
    icon: CalendarClock,
    title: 'Run contests',
    body: 'Create and organize timed rounds, monitor submissions and review classroom analytics.',
  },
] as const

export function Community() {
  return (
    <section id="contests" className="border-b border-cc-border">
      <Container className="py-20 sm:py-28">
        <SectionHeading
          index="04"
          label="The coding community"
          title="Nobody gets good at this alone."
        >
          CampusCode turns practice into something your whole campus does together — with clear
          progress tracking for students and faculty.
        </SectionHeading>

        <div className="mt-14 grid gap-10 lg:grid-cols-12 lg:gap-12">
          <ul className="space-y-8 lg:col-span-4">
            {WAYS.map((w, i) => (
              <Reveal
                as="li"
                key={w.title}
                delay={i * 110}
                className="border-t border-cc-foreground/25 pt-5"
              >
                <p className="font-cc-mono text-xs text-cc-signal-ink">0{i + 1}</p>
                <h3 className="mt-2 font-cc-display text-xl font-semibold tracking-tight">
                  {w.title}
                </h3>
                <p className="mt-2 text-[15px] leading-relaxed text-cc-muted-foreground">
                  {w.body}
                </p>
              </Reveal>
            ))}
          </ul>

          <Reveal delay={120} className="grid min-w-0 gap-6 lg:col-span-8">
            {/* Platform directory styled as crisp editorial table */}
            <div className="overflow-hidden rounded-md border border-cc-border bg-cc-card">
              <div className="flex items-center justify-between border-b border-cc-border px-5 py-3">
                <h3 className="font-cc-display text-base font-semibold">Student portal modules</h3>
                <Link
                  to="/leaderboard"
                  className="inline-flex items-center gap-1 font-cc-mono text-[11px] uppercase tracking-widest text-cc-signal-ink transition-colors hover:text-cc-foreground"
                >
                  Open leaderboard <ArrowUpRight className="size-3.5" />
                </Link>
              </div>
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-cc-border text-left font-cc-mono text-[11px] uppercase tracking-widest text-cc-muted-foreground">
                    <th scope="col" className="w-14 px-5 py-2 font-normal">
                      #
                    </th>
                    <th scope="col" className="py-2 font-normal">
                      Module
                    </th>
                    <th scope="col" className="hidden px-4 py-2 font-normal sm:table-cell">
                      Purpose
                    </th>
                    <th scope="col" className="w-24 py-2 pr-5 text-right font-normal">
                      Link
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-cc-border">
                  {PLATFORM_OVERVIEW_ROWS.map((row) => (
                    <tr key={row.index} className="transition-colors hover:bg-cc-accent">
                      <td className="px-5 py-3 font-cc-mono text-xs">
                        <span
                          className={cn(
                            'inline-flex size-6 items-center justify-center rounded-xs',
                            row.index === '01'
                              ? 'bg-cc-signal text-cc-signal-foreground'
                              : 'text-cc-muted-foreground',
                          )}
                        >
                          {row.index}
                        </span>
                      </td>
                      <td className="py-3">
                        <p className="font-medium text-cc-foreground">{row.area}</p>
                        <p className="text-xs text-cc-muted-foreground sm:hidden">{row.detail}</p>
                      </td>
                      <td className="hidden px-4 py-3 text-cc-muted-foreground sm:table-cell">
                        {row.detail}
                      </td>
                      <td className="py-3 pr-5 text-right font-cc-mono text-xs">
                        <Link
                          to={row.href}
                          className="inline-flex items-center gap-1 text-cc-foreground transition-colors hover:text-cc-signal-ink"
                        >
                          {row.cta} <ArrowUpRight className="size-3.5" />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="grid gap-6 md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
              {/* Visual activity heatmap preview */}
              <div className="rounded-md border border-cc-border bg-cc-card p-5">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="font-cc-display text-base font-semibold">Consistency heatmap</h3>
                  <p className="flex items-center gap-1.5 font-cc-mono text-xs text-cc-signal-ink">
                    <Flame className="size-3.5" /> Illustrative preview
                  </p>
                </div>
                <div
                  className="mt-4 grid grid-flow-col grid-rows-7 gap-[3px]"
                  style={{ gridAutoColumns: 'minmax(0, 1fr)' }}
                  role="img"
                  aria-label="Illustrative submission heatmap preview"
                >
                  {Array.from({ length: WEEKS * 7 }, (_, i) => {
                    const level = heatLevel(Math.floor(i / 7), i % 7)
                    return (
                      <span
                        key={i}
                        className={cn('aspect-square rounded-[1px]', HEAT_CLASSES[level])}
                      />
                    )
                  })}
                </div>
                <div className="mt-3 flex items-center justify-between font-cc-mono text-[11px] text-cc-muted-foreground">
                  <span>Tracks your daily practice</span>
                  <span className="flex items-center gap-1">
                    Less
                    {HEAT_CLASSES.map((c) => (
                      <span key={c} className={cn('size-2.5 rounded-[1px]', c)} />
                    ))}
                    More
                  </span>
                </div>
              </div>

              {/* Contests portal card */}
              <div className="flex flex-col rounded-md border border-cc-ink bg-cc-ink p-5 text-cc-ink-foreground">
                <p className="flex items-center gap-2 font-cc-mono text-[11px] uppercase tracking-widest text-cc-signal">
                  <span className="size-1.5 rounded-full bg-cc-signal" /> Contests
                </p>
                <h3 className="mt-3 font-cc-display text-xl font-semibold tracking-tight">
                  Timed coding rounds
                </h3>
                <p className="mt-2 text-sm text-cc-ink-muted">
                  Explore active, upcoming and past contests in the CampusCode contests portal.
                </p>
                <div className="mt-auto border-t border-cc-ink-line pt-4">
                  <Link
                    to="/contests"
                    className="inline-flex items-center gap-1.5 font-cc-mono text-xs text-cc-signal transition-colors hover:text-cc-ink-foreground"
                  >
                    Open Contests Portal <ArrowUpRight className="size-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </Reveal>
        </div>

        {/* Faculty band */}
        <Reveal className="mt-20 border-t border-cc-foreground/25 pt-10">
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <p className="font-cc-mono text-xs uppercase tracking-[0.14em] text-cc-muted-foreground">
                For teachers &amp; administrators
              </p>
              <h3 className="mt-3 font-cc-display text-2xl font-semibold leading-tight tracking-tight">
                The same platform runs your lab, your course and your contest.
              </h3>
              <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 font-cc-mono text-xs">
                <Link
                  to="/teacher/login"
                  className="inline-flex items-center gap-1 text-cc-signal-ink transition-colors hover:text-cc-foreground"
                >
                  Teacher Login <ArrowUpRight className="size-3.5" />
                </Link>
                <Link
                  to="/teacher/signup"
                  className="inline-flex items-center gap-1 text-cc-muted-foreground transition-colors hover:text-cc-foreground"
                >
                  Faculty Sign Up <ArrowUpRight className="size-3.5" />
                </Link>
              </div>
            </div>
            <ul className="grid gap-8 sm:grid-cols-3 lg:col-span-8">
              {FACULTY.map(({ icon: Icon, title, body }) => (
                <li key={title}>
                  <Icon className="size-5 text-cc-signal-ink" strokeWidth={1.75} />
                  <h4 className="mt-3 font-semibold">{title}</h4>
                  <p className="mt-1.5 text-sm leading-relaxed text-cc-muted-foreground">{body}</p>
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
      </Container>
    </section>
  )
}
