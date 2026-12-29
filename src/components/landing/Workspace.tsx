import { ArrowUpRight, Check, ChevronDown, CircleCheck, Code2, Loader2, Play } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'

import { cn } from '@/lib/utils'

import {
  SEEDED_TWO_SUM_TEST_COUNT,
  WORKSPACE_CASES,
  WORKSPACE_LANGS,
  type Lang,
} from './data'
import { CodeBlock } from './highlight'
import { Reveal } from './motion'
import { Container, Eyebrow } from './primitives'

type Phase = 'idle' | 'running' | 'ran' | 'submitting' | 'accepted'

const LANG_KEYS = Object.keys(WORKSPACE_LANGS) as Lang[]

export function Workspace() {
  const [lang, setLang] = useState<Lang>('cpp')
  const [menuOpen, setMenuOpen] = useState(false)
  const [phase, setPhase] = useState<Phase>('idle')
  const [progress, setProgress] = useState(0)
  const [activeCase, setActiveCase] = useState(0)
  const dropdownRef = useRef<HTMLDivElement>(null)

  const current = WORKSPACE_LANGS[lang]
  const busy = phase === 'running' || phase === 'submitting'

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setMenuOpen(false)
      }
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false)
    }
    document.addEventListener('mousedown', onDocClick)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDocClick)
      document.removeEventListener('keydown', onKey)
    }
  }, [])

  // Interactive preview simulation (no fake server metrics claimed).
  useEffect(() => {
    if (phase !== 'running' && phase !== 'submitting') return
    const total = phase === 'running' ? WORKSPACE_CASES.length : SEEDED_TWO_SUM_TEST_COUNT
    const stepMs = phase === 'running' ? 400 : 280
    const id = window.setInterval(() => {
      setProgress((p) => {
        if (p + 1 >= total) {
          window.clearInterval(id)
          setPhase(phase === 'running' ? 'ran' : 'accepted')
          return total
        }
        return p + 1
      })
    }, stepMs)
    return () => window.clearInterval(id)
  }, [phase])

  const start = (next: 'running' | 'submitting') => {
    setProgress(0)
    setPhase(next)
  }

  const changeLang = (value: Lang) => {
    setLang(value)
    setMenuOpen(false)
    setPhase('idle')
    setProgress(0)
  }

  const shownCase = WORKSPACE_CASES[activeCase] ?? WORKSPACE_CASES[0]
  const casePassed = (i: number) =>
    phase === 'ran' || phase === 'accepted' || (phase === 'running' && i < progress)

  return (
    <section id="workspace" className="border-b border-cc-ink bg-cc-ink text-cc-ink-foreground">
      <Container className="py-20 sm:py-28">
        <Reveal className="grid gap-6 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-7">
            <Eyebrow index="03" className="text-cc-ink-muted [&>span:first-child]:text-cc-signal">
              The workspace
            </Eyebrow>
            <h2 className="mt-5 font-cc-display text-[2rem] font-semibold leading-[1.08] tracking-tight text-balance sm:text-[2.6rem]">
              A real editor and a real judge, right next to the problem.
            </h2>
          </div>
          <p className="max-w-md self-end text-base leading-relaxed text-cc-ink-muted lg:col-span-5 lg:justify-self-end">
            Interactive preview of Two Sum (problem #1). Switch between all 6 Judge0 languages,
            press Run to step through sample cases, or open it in the live editor.
          </p>
        </Reveal>

        <Reveal
          delay={80}
          className="mt-12 overflow-hidden rounded-md border border-cc-editor-line bg-cc-editor"
        >
          {/* Window bar */}
          <div className="flex items-center justify-between gap-4 border-b border-cc-editor-line px-4 py-2.5 font-cc-mono text-xs text-cc-editor-dim">
            <p className="min-w-0 truncate">
              Problems <span className="mx-1 opacity-50">/</span> Array{' '}
              <span className="mx-1 opacity-50">/</span>{' '}
              <span className="text-cc-editor-fg">1. Two Sum</span>
            </p>
            <Link
              to="/problems/1"
              className="flex shrink-0 items-center gap-1 text-cc-signal transition-colors hover:text-cc-editor-fg"
            >
              Open live editor <ArrowUpRight className="size-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-[minmax(0,1fr)] lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
            {/* Problem statement */}
            <div className="min-w-0 border-b border-cc-editor-line p-5 sm:p-6 lg:border-b-0 lg:border-r">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                <h3 className="font-cc-display text-xl font-semibold tracking-tight text-cc-editor-fg">
                  1. Two Sum
                </h3>
                <span className="rounded-xs border border-cc-pass/50 px-1.5 py-0.5 font-cc-mono text-[11px] text-cc-pass">
                  Easy
                </span>
              </div>
              <ul className="mt-3 flex flex-wrap gap-2 font-cc-mono text-[11px] text-cc-editor-dim">
                <li className="rounded-xs bg-cc-editor-raised px-2 py-0.5">Array</li>
                <li className="rounded-xs bg-cc-editor-raised px-2 py-0.5">Hash Table</li>
                <li className="rounded-xs bg-cc-editor-raised px-2 py-0.5">
                  {SEEDED_TWO_SUM_TEST_COUNT} seeded tests
                </li>
              </ul>

              <div className="mt-5 space-y-4 text-sm leading-relaxed text-cc-editor-fg/85">
                <p>
                  Given an array of integers{' '}
                  <code className="font-cc-mono text-cc-editor-fg">nums</code> and an integer{' '}
                  <code className="font-cc-mono text-cc-editor-fg">target</code>, return indices of
                  the two numbers such that they add up to{' '}
                  <code className="font-cc-mono text-cc-editor-fg">target</code>.
                </p>
                <div>
                  <p className="font-cc-mono text-[11px] uppercase tracking-widest text-cc-editor-dim">
                    Example 1
                  </p>
                  <pre className="mt-2 overflow-x-auto rounded-sm border border-cc-editor-line bg-cc-editor-raised p-3 font-cc-mono text-xs leading-relaxed text-cc-editor-fg">
{`Input:  nums = [2,7,11,15], target = 9
Output: [0, 1]
Why:    nums[0] + nums[1] == 9`}
                  </pre>
                </div>
                <div>
                  <p className="font-cc-mono text-[11px] uppercase tracking-widest text-cc-editor-dim">
                    Constraints
                  </p>
                  <ul className="mt-2 space-y-1 font-cc-mono text-xs text-cc-editor-fg/85">
                    <li>2 ≤ nums.length ≤ 10⁴</li>
                    <li>-10⁹ ≤ nums[i], target ≤ 10⁹</li>
                    <li>Only one valid answer exists.</li>
                  </ul>
                </div>
              </div>
            </div>

            {/* Editor + console */}
            <div className="flex min-w-0 flex-col">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-cc-editor-line px-3 py-2.5 sm:px-4">
                <div className="flex items-center gap-3">
                  {/* Accessible custom language selector matching Lovable styling */}
                  <div ref={dropdownRef} className="relative">
                    <button
                      type="button"
                      aria-haspopup="listbox"
                      aria-expanded={menuOpen}
                      aria-label="Programming language"
                      onClick={() => setMenuOpen((v) => !v)}
                      className="flex h-9 w-[8.5rem] cursor-pointer items-center justify-between whitespace-nowrap rounded-sm border border-cc-editor-line bg-cc-editor-raised px-3 font-cc-mono text-xs text-cc-editor-fg transition-colors hover:border-cc-editor-fg/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cc-signal sm:w-[9.5rem]"
                    >
                      <span className="flex items-center gap-1.5">
                        <Code2 className="size-3.5 text-cc-editor-dim" />
                        {current.label}
                      </span>
                      <ChevronDown className="size-3.5 text-cc-editor-dim" />
                    </button>
                    {menuOpen ? (
                      <ul
                        role="listbox"
                        aria-label="Choose language"
                        className="absolute left-0 top-[calc(100%+4px)] z-20 w-[9.5rem] overflow-hidden rounded-sm border border-cc-editor-line bg-cc-editor-raised p-1 shadow-xl"
                      >
                        {LANG_KEYS.map((key) => (
                          <li key={key} role="option" aria-selected={key === lang}>
                            <button
                              type="button"
                              onClick={() => changeLang(key)}
                              className={cn(
                                'flex w-full cursor-pointer items-center justify-between rounded-xs px-2.5 py-1.5 text-left font-cc-mono text-xs transition-colors',
                                key === lang
                                  ? 'bg-cc-editor-line text-cc-editor-fg'
                                  : 'text-cc-editor-dim hover:bg-cc-editor-line/60 hover:text-cc-editor-fg',
                              )}
                            >
                              <span>{WORKSPACE_LANGS[key].label}</span>
                              {key === lang ? <Check className="size-3.5 text-cc-signal" /> : null}
                            </button>
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </div>
                  <span className="hidden font-cc-mono text-xs text-cc-editor-dim sm:inline">
                    {current.file}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => start('running')}
                    disabled={busy}
                    className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-sm border border-cc-editor-line px-3.5 text-sm font-medium text-cc-editor-fg transition-colors hover:border-cc-editor-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cc-signal disabled:opacity-50"
                  >
                    {phase === 'running' ? (
                      <Loader2 className="size-3.5 animate-spin" />
                    ) : (
                      <Play className="size-3.5" />
                    )}
                    Run
                  </button>
                  <button
                    type="button"
                    onClick={() => start('submitting')}
                    disabled={busy}
                    className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-sm bg-cc-signal px-4 text-sm font-semibold text-cc-signal-foreground transition-colors hover:bg-cc-editor-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cc-signal disabled:opacity-60"
                  >
                    {phase === 'submitting' ? <Loader2 className="size-3.5 animate-spin" /> : null}
                    Submit
                  </button>
                </div>
              </div>

              <CodeBlock
                code={current.code}
                label={`${current.label} solution for Two Sum`}
                className="max-h-[22rem] grow overflow-y-auto"
              />

              {/* Console */}
              <div className="border-t border-cc-editor-line bg-cc-editor-raised/60" aria-live="polite">
                <div className="flex items-center justify-between gap-3 border-b border-cc-editor-line px-3 sm:px-4">
                  <div role="tablist" aria-label="Sample test cases" className="flex">
                    {WORKSPACE_CASES.map((_, i) => (
                      <button
                        key={i}
                        type="button"
                        role="tab"
                        aria-selected={activeCase === i}
                        onClick={() => setActiveCase(i)}
                        className={cn(
                          '-mb-px flex cursor-pointer items-center gap-1.5 border-b-2 px-2 py-2.5 font-cc-mono text-xs transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-cc-signal sm:px-3',
                          activeCase === i
                            ? 'border-cc-signal text-cc-editor-fg'
                            : 'border-transparent text-cc-editor-dim hover:text-cc-editor-fg',
                        )}
                      >
                        {casePassed(i) ? (
                          <Check className="size-3.5 text-cc-pass" />
                        ) : (
                          <span className="size-1.5 rounded-full bg-cc-editor-dim/60" />
                        )}
                        Case {i + 1}
                      </button>
                    ))}
                  </div>
                  <p className="shrink-0 whitespace-nowrap font-cc-mono text-[11px] text-cc-editor-dim">
                    {phase === 'idle' && 'Preview · simulated'}
                    {phase === 'running' && `Running ${progress}/${WORKSPACE_CASES.length}`}
                    {phase === 'ran' && (
                      <span className="text-cc-pass">
                        {WORKSPACE_CASES.length}/{WORKSPACE_CASES.length} passed
                      </span>
                    )}
                    {phase === 'submitting' &&
                      `Checking ${progress}/${SEEDED_TWO_SUM_TEST_COUNT}`}
                    {phase === 'accepted' && <span className="text-cc-pass">Accepted (preview)</span>}
                  </p>
                </div>

                <div className="min-h-[9.5rem] p-4 sm:px-5">
                  {phase === 'accepted' ? (
                    <div className="cc-rise-in">
                      <p className="flex items-center gap-2 font-cc-display text-xl font-semibold text-cc-pass">
                        <CircleCheck className="size-5" /> Preview Accepted
                      </p>
                      <dl className="mt-4 grid grid-cols-2 gap-4 font-cc-mono text-xs sm:grid-cols-3">
                        <div>
                          <dt className="text-cc-editor-dim">Seeded tests</dt>
                          <dd className="mt-1 text-sm text-cc-editor-fg">
                            {SEEDED_TWO_SUM_TEST_COUNT} / {SEEDED_TWO_SUM_TEST_COUNT}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-cc-editor-dim">Language</dt>
                          <dd className="mt-1 text-sm text-cc-editor-fg">{current.label}</dd>
                        </div>
                        <div className="col-span-2 sm:col-span-1">
                          <dt className="text-cc-editor-dim">Live judging</dt>
                          <dd className="mt-1 text-sm">
                            <Link
                              to="/problems/1"
                              className="text-cc-signal underline-offset-4 hover:underline"
                            >
                              Run on Judge0 →
                            </Link>
                          </dd>
                        </div>
                      </dl>
                      <p className="mt-4 font-cc-mono text-[11px] text-cc-editor-dim">
                        This landing page widget is an interactive simulation. Sign in and open the
                        problem page for real Judge0 execution, runtime and memory metrics.
                      </p>
                    </div>
                  ) : phase === 'submitting' ? (
                    <div>
                      <p className="font-cc-mono text-xs text-cc-editor-dim">
                        Stepping through seeded test cases (preview)…
                      </p>
                      <div className="mt-3 h-1.5 bg-cc-editor-line">
                        <span
                          className="block h-full bg-cc-signal transition-[width] duration-150"
                          style={{ width: `${(progress / SEEDED_TWO_SUM_TEST_COUNT) * 100}%` }}
                        />
                      </div>
                    </div>
                  ) : (
                    <dl className="grid gap-3 font-cc-mono text-xs sm:grid-cols-[5.5rem_minmax(0,1fr)] sm:gap-x-4 sm:gap-y-2.5">
                      <dt className="text-cc-editor-dim">Input</dt>
                      <dd className="overflow-x-auto whitespace-nowrap text-cc-editor-fg">
                        {shownCase.input}
                      </dd>
                      <dt className="text-cc-editor-dim">Expected</dt>
                      <dd className="overflow-x-auto whitespace-nowrap text-cc-editor-fg">
                        {shownCase.expected}
                      </dd>
                      <dt className="text-cc-editor-dim">Output</dt>
                      <dd className="overflow-x-auto whitespace-nowrap">
                        {casePassed(activeCase) ? (
                          <span className="cc-rise-in inline-block text-cc-pass">
                            {shownCase.expected}
                          </span>
                        ) : phase === 'running' ? (
                          <span className="text-cc-editor-dim">running…</span>
                        ) : (
                          <span className="text-cc-editor-dim">— press Run</span>
                        )}
                      </dd>
                    </dl>
                  )}
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </Container>
    </section>
  )
}
