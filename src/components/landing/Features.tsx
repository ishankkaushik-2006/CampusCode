import {
  ArrowUpRight,
  BookOpen,
  Braces,
  ChartNoAxesColumn,
  ListChecks,
  SquareTerminal,
  Trophy,
  type LucideIcon,
} from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'

import { cn } from '@/lib/utils'

import { DSA_TRACKS, LANGUAGE_CHIPS, type LandingProblemItem } from './data'
import { Reveal } from './motion'
import { Container, DifficultyTag, SectionHeading } from './primitives'

function FeatureCell({
  icon: Icon,
  title,
  body,
  className,
  wide = false,
  children,
}: {
  icon: LucideIcon
  title: string
  body: string
  className?: string
  wide?: boolean
  children: ReactNode
}) {
  return (
    <article
      className={cn(
        'group flex flex-col bg-cc-background p-6 sm:p-8',
        wide && 'lg:grid lg:grid-cols-12 lg:items-center lg:gap-x-10',
        className,
      )}
    >
      <div className={cn(wide && 'lg:col-span-5')}>
        <div className="flex items-center gap-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-sm border border-cc-border bg-cc-card text-cc-foreground transition-colors group-hover:border-cc-ink group-hover:bg-cc-ink group-hover:text-cc-ink-foreground">
            <Icon className="size-[18px]" strokeWidth={1.75} />
          </span>
          <h3 className="font-cc-display text-xl font-semibold tracking-tight">{title}</h3>
        </div>
        <p className="mt-4 max-w-md text-[15px] leading-relaxed text-cc-muted-foreground">{body}</p>
      </div>
      <div className={cn('mt-7 flex grow flex-col justify-end', wide && 'lg:col-span-7 lg:mt-0')}>
        {children}
      </div>
    </article>
  )
}

const VERDICTS = [
  { label: 'Accepted', meta: 'All tests pass', dot: 'bg-cc-pass' },
  { label: 'Wrong Answer', meta: 'Output mismatch', dot: 'bg-cc-fail' },
  { label: 'Time Limit Exceeded', meta: 'Limit exceeded', dot: 'bg-cc-warn' },
  { label: 'Runtime Error', meta: 'Execution error', dot: 'bg-cc-ink' },
] as const

export interface TopicStatItem {
  topic: string
  count: number
}

export function Features({
  problems,
  totalProblems,
  isLive,
  topics,
}: {
  problems: LandingProblemItem[]
  totalProblems: number
  isLive: boolean
  topics: TopicStatItem[]
}) {
  const maxTopicCount = Math.max(1, ...topics.map((t) => t.count))

  return (
    <section id="problems" className="border-b border-cc-border">
      <Container className="py-20 sm:py-28">
        <SectionHeading
          index="01"
          label="What you get"
          title="Everything a serious practice routine needs, in one place."
        >
          No scattered tabs, no local setup. A curated problem library, a browser editor and a
          Judge0-backed evaluator — built around how college students learn DSA.
        </SectionHeading>

        <Reveal
          delay={80}
          className="mt-14 grid gap-px overflow-hidden rounded-md border border-cc-border bg-cc-border lg:grid-cols-12"
        >
          <FeatureCell
            icon={BookOpen}
            title="Curated DSA problem library"
            body={
              isLive
                ? 'Live problems loaded directly from your CampusCode database, organized by topic and difficulty.'
                : 'Problems organized by topic and difficulty, from arrays and strings to linked lists and trees.'
            }
            className="lg:col-span-7"
          >
            <div className="overflow-hidden rounded-sm border border-cc-border bg-cc-card">
              <div className="grid grid-cols-[2.5rem_minmax(0,1fr)_auto] gap-x-4 border-b border-cc-border px-4 py-2 font-cc-mono text-[11px] uppercase tracking-widest text-cc-muted-foreground sm:grid-cols-[2.5rem_minmax(0,1fr)_8.5rem_4.5rem_3.5rem]">
                <span>#</span>
                <span>Title</span>
                <span className="hidden sm:block">Topic</span>
                <span>Level</span>
                <span className="hidden text-right sm:block">Acc.</span>
              </div>
              <ul className="divide-y divide-cc-border">
                {problems.slice(0, 4).map((p, idx) => (
                  <li key={p.id}>
                    <Link
                      to={`/problems/${p.id}`}
                      className="grid grid-cols-[2.5rem_minmax(0,1fr)_auto] items-center gap-x-4 px-4 py-2.5 text-sm transition-colors hover:bg-cc-accent sm:grid-cols-[2.5rem_minmax(0,1fr)_8.5rem_4.5rem_3.5rem]"
                    >
                      <span className="font-cc-mono text-xs text-cc-muted-foreground">
                        {/^\d+$/.test(p.id) ? p.id : idx + 1}
                      </span>
                      <span className="truncate font-medium text-cc-foreground">{p.title}</span>
                      <span className="hidden truncate text-cc-muted-foreground sm:block">
                        {p.topic}
                      </span>
                      <DifficultyTag level={p.level} />
                      <span className="hidden text-right font-cc-mono text-xs text-cc-muted-foreground sm:block">
                        {p.acceptance}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
              <div className="flex items-center justify-between border-t border-cc-border px-4 py-2 font-cc-mono text-[11px] text-cc-muted-foreground">
                <span>
                  {isLive ? `${totalProblems} published` : 'Seeded problem catalog'}
                </span>
                <Link
                  to="/problems"
                  className="inline-flex items-center gap-1 text-cc-foreground transition-colors hover:text-cc-signal-ink"
                >
                  Browse all <ArrowUpRight className="size-3.5" />
                </Link>
              </div>
            </div>
          </FeatureCell>

          <FeatureCell
            icon={SquareTerminal}
            title="Online code editor"
            body="Syntax highlighting, starter code templates and a clean split-pane workspace right next to each problem statement."
            className="lg:col-span-5"
          >
            <div className="rounded-sm border border-cc-ink bg-cc-editor p-4 font-cc-mono text-[13px] leading-relaxed text-cc-editor-fg">
              <p>
                <span className="text-cc-syn-keyword">while</span> (lo {'<'} hi) {'{'}
              </p>
              <p className="pl-5">
                <span className="text-cc-syn-type">int</span> mid = lo + (hi - lo) /{' '}
                <span className="text-cc-syn-number">2</span>;
                <span aria-hidden="true" className="cc-caret ml-px" />
              </p>
              <p>{'}'}</p>
              <p className="mt-4 flex flex-wrap gap-x-4 gap-y-1 border-t border-cc-editor-line pt-3 text-[11px] text-cc-editor-dim">
                <span>Sample &amp; hidden test cases</span>
                <span>Starter templates included</span>
              </p>
            </div>
          </FeatureCell>

          <FeatureCell
            icon={Braces}
            title="Multiple programming languages"
            body="Configured with Judge0 language IDs so you can solve in the language your course or next interview uses."
            className="lg:col-span-4"
          >
            <ul className="flex flex-wrap gap-2">
              {LANGUAGE_CHIPS.map((lang) => (
                <li
                  key={lang}
                  className="rounded-sm border border-cc-border bg-cc-card px-2.5 py-1 font-cc-mono text-xs transition-colors hover:border-cc-ink"
                >
                  {lang}
                </li>
              ))}
            </ul>
          </FeatureCell>

          <FeatureCell
            icon={ListChecks}
            title="Automated code evaluation"
            body="Every submission runs against sample and hidden test cases through Judge0 with time and memory limits."
            className="lg:col-span-4"
          >
            <ul className="divide-y divide-cc-border border-y border-cc-border">
              {VERDICTS.map((v) => (
                <li key={v.label} className="flex items-center justify-between gap-3 py-2 text-sm">
                  <span className="flex items-center gap-2.5">
                    <span className={cn('size-2 rounded-full', v.dot)} />
                    {v.label}
                  </span>
                  <span className="font-cc-mono text-xs text-cc-muted-foreground">{v.meta}</span>
                </li>
              ))}
            </ul>
          </FeatureCell>

          <FeatureCell
            icon={Trophy}
            title="Coding contests"
            body="Timed rounds with structured problem sets and standings so your batch can practice under real contest pressure."
            className="lg:col-span-4"
          >
            <div className="rounded-sm border border-dashed border-cc-foreground/30 bg-cc-card p-4">
              <div className="flex items-center justify-between font-cc-mono text-[11px] uppercase tracking-widest text-cc-muted-foreground">
                <span>Contests Portal</span>
                <span className="text-cc-signal-ink">Timed rounds</span>
              </div>
              <p className="mt-2 font-cc-display text-lg font-semibold">
                Compete with your campus
              </p>
              <div className="mt-3 flex items-center justify-between border-t border-dashed border-cc-foreground/30 pt-3 font-cc-mono text-[11px] text-cc-muted-foreground">
                <span>Active · Upcoming · Past</span>
                <Link
                  to="/contests"
                  className="inline-flex items-center gap-1 text-cc-foreground transition-colors hover:text-cc-signal-ink"
                >
                  Open <ArrowUpRight className="size-3.5" />
                </Link>
              </div>
            </div>
          </FeatureCell>

          <FeatureCell
            icon={ChartNoAxesColumn}
            title="Leaderboards and progress tracking"
            body="Track submission history, topic coverage and rankings across CampusCode — visible to students and faculty."
            className="lg:col-span-12"
            wide
          >
            {topics.length > 0 ? (
              <ul className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
                {topics.slice(0, 4).map((t) => {
                  const pct = Math.max(12, Math.round((t.count / maxTopicCount) * 100))
                  return (
                    <li key={t.topic}>
                      <div className="flex items-baseline justify-between gap-3 text-sm">
                        <span className="font-medium">{t.topic}</span>
                        <span className="font-cc-mono text-xs text-cc-muted-foreground">
                          {t.count} {t.count === 1 ? 'problem' : 'problems'}
                        </span>
                      </div>
                      <div
                        className="mt-2 flex h-1.5 text-cc-ink"
                        role="img"
                        aria-label={`${t.topic}: ${t.count} published problems`}
                      >
                        <span className="bg-cc-signal" style={{ width: `${pct}%` }} />
                        <span className="cc-bg-hatch flex-1 opacity-60" />
                      </div>
                    </li>
                  )
                })}
              </ul>
            ) : (
              <ul className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
                {DSA_TRACKS.map((topic) => (
                  <li key={topic}>
                    <div className="flex items-baseline justify-between gap-3 text-sm">
                      <span className="font-medium">{topic}</span>
                      <span className="font-cc-mono text-xs text-cc-muted-foreground">Track</span>
                    </div>
                    <div className="mt-2 flex h-1.5 text-cc-ink" aria-hidden="true">
                      <span className="cc-bg-hatch flex-1 opacity-60" />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </FeatureCell>
        </Reveal>
      </Container>
    </section>
  )
}
