import { ArrowRight, Check, X } from 'lucide-react'
import type { CSSProperties } from 'react'

import { cn } from '@/lib/utils'

import { HERO_CODE } from './data'
import { CodeBlock } from './highlight'
import { ButtonLink, Container, RouterButtonLink } from './primitives'

const WALKTHROUGH_STEPS = [
  {
    n: 1,
    verdict: 'Time Limit Exceeded',
    note: 'Nested loops baseline',
    complexity: 'O(n²)',
    tag: 'Brute force',
    ok: false,
  },
  {
    n: 2,
    verdict: 'Wrong Answer',
    note: 'Lost original indices after sort',
    complexity: 'O(n log n)',
    tag: 'Sorting attempt',
    ok: false,
  },
  {
    n: 3,
    verdict: 'Accepted',
    note: 'Single pass with a hash map',
    complexity: 'O(n)',
    tag: 'Optimal',
    ok: true,
  },
] as const

function HeroWorkbench() {
  return (
    <div className="overflow-hidden rounded-md border border-cc-ink bg-cc-editor shadow-[8px_8px_0_0_var(--cc-border)]">
      {/* Title bar */}
      <div className="flex items-center justify-between border-b border-cc-editor-line px-4 py-2.5">
        <div className="flex min-w-0 items-center gap-3 font-cc-mono text-xs text-cc-editor-dim">
          <span className="rounded-xs bg-cc-editor-raised px-2 py-1 text-cc-editor-fg">
            two_sum.py
          </span>
          <span className="hidden truncate sm:inline">sample.txt</span>
        </div>
        <span className="font-cc-mono text-xs text-cc-editor-dim">#1 · Two Sum</span>
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] lg:grid-cols-[minmax(0,1fr)_17rem]">
        <div className="flex min-w-0 flex-col">
          <CodeBlock
            code={HERO_CODE}
            activeLine={6}
            caretLine={6}
            label="Two Sum solution walkthrough in Python"
          />
          <div className="mt-auto border-t border-cc-editor-line px-4 py-3 font-cc-mono text-xs leading-relaxed">
            <p className="text-[11px] uppercase tracking-[0.12em] text-cc-editor-dim">
              Sample Output
            </p>
            <p className="mt-2 text-cc-editor-dim">
              <span className="text-cc-signal">$</span> judge0 --sample
            </p>
            <p className="text-cc-editor-fg">
              two_sum([2, 7, 11, 15], 9) <span className="text-cc-editor-dim">→</span> [0, 1]{' '}
              <span className="text-cc-pass">✓</span>
            </p>
            <p className="text-cc-editor-fg">
              two_sum([3, 2, 4], 6) <span className="text-cc-editor-dim">→</span> [1, 2]{' '}
              <span className="text-cc-pass">✓</span>
            </p>
          </div>
          <div className="flex items-center justify-between border-t border-cc-editor-line px-4 py-2 font-cc-mono text-[11px] text-cc-editor-dim">
            <span>Python 3 · Ln 6, Col 35</span>
            <span className="flex items-center gap-1.5 text-cc-pass">
              <span className="size-1.5 rounded-full bg-cc-pass" /> Example
            </span>
          </div>
        </div>

        {/* Example iteration walkthrough */}
        <div className="border-t border-cc-editor-line bg-cc-background text-cc-foreground lg:border-l lg:border-t-0">
          <p className="border-b border-cc-border px-4 py-2.5 font-cc-mono text-[11px] uppercase tracking-[0.12em] text-cc-muted-foreground">
            Example walkthrough
          </p>
          <ol className="divide-y divide-cc-border">
            {WALKTHROUGH_STEPS.map((a) => (
              <li
                key={a.n}
                className={cn('cc-enter px-4 py-3', a.ok && 'bg-cc-card')}
                style={{ '--enter-delay': `${650 + a.n * 280}ms` } as CSSProperties}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={cn(
                      'flex items-center gap-1.5 text-[13px] font-semibold',
                      a.ok ? 'text-cc-pass-ink' : 'text-cc-muted-foreground',
                    )}
                  >
                    {a.ok ? <Check className="size-3.5" /> : <X className="size-3.5" />}
                    {a.verdict}
                  </span>
                  <span className="font-cc-mono text-[11px] text-cc-muted-foreground">#{a.n}</span>
                </div>
                <p className="mt-1 text-xs text-cc-muted-foreground">{a.note}</p>
                <div className="mt-2 flex items-center justify-between font-cc-mono text-[11px]">
                  <span
                    className={cn(
                      'rounded-xs border px-1.5 py-0.5',
                      a.ok
                        ? 'border-cc-pass-ink/40 text-cc-pass-ink'
                        : 'border-cc-border text-cc-muted-foreground',
                    )}
                  >
                    {a.complexity}
                  </span>
                  <span className={a.ok ? 'text-cc-foreground' : 'text-cc-muted-foreground'}>
                    {a.tag}
                  </span>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  )
}

export function Hero() {
  return (
    <section id="top" className="relative overflow-hidden border-b border-cc-border">
      <Container className="relative">
        <div
          aria-hidden="true"
          className="cc-bg-guides pointer-events-none absolute inset-x-5 inset-y-0 border-r border-cc-border opacity-60 sm:inset-x-8"
        />
        <div className="relative grid items-center gap-12 py-14 sm:py-20 lg:grid-cols-12 lg:gap-10 lg:py-24">
          <div className="lg:col-span-5">
            <p className="cc-enter inline-flex items-center gap-2 border border-cc-border bg-cc-card px-2.5 py-1 font-cc-mono text-[11px] uppercase tracking-[0.12em] text-cc-muted-foreground">
              <span className="size-1.5 bg-cc-signal" />
              The coding platform for your campus
            </p>
            <h1 className="cc-enter mt-6 font-cc-display [--enter-delay:80ms] text-[2.75rem] font-bold leading-[0.98] tracking-[-0.03em] text-balance sm:text-6xl lg:text-[4.25rem]">
              Solve it once.
              <br />
              Then solve it{' '}
              <span className="relative whitespace-nowrap">
                better
                <span
                  aria-hidden="true"
                  className="cc-draw-x absolute inset-x-0 -bottom-1 h-[0.14em] bg-cc-signal [--enter-delay:750ms]"
                />
              </span>
              .
            </h1>
            <p className="cc-enter mt-6 max-w-[34rem] text-lg [--enter-delay:160ms] leading-relaxed text-cc-muted-foreground">
              CampusCode is where your college practices data structures and algorithms. Pick a
              problem, write real code in the browser, run automated tests via Judge0, and track
              your progress one accepted solution at a time.
            </p>
            <div className="cc-enter mt-8 flex flex-col gap-3 sm:flex-row [--enter-delay:240ms]">
              <RouterButtonLink to="/problems" variant="signal" size="lg">
                Start Coding <ArrowRight />
              </RouterButtonLink>
              <ButtonLink href="#problems" variant="outline" size="lg">
                Explore Problems
              </ButtonLink>
            </div>
            <ul className="cc-enter mt-8 flex flex-wrap gap-x-6 [--enter-delay:320ms] gap-y-2 font-cc-mono text-xs text-cc-muted-foreground">
              <li>
                <span className="text-cc-signal-ink">/</span> Nothing to install
              </li>
              <li>
                <span className="text-cc-signal-ink">/</span> 6 Judge0 languages
              </li>
              <li>
                <span className="text-cc-signal-ink">/</span> Automated verdicts
              </li>
            </ul>
          </div>

          <div className="cc-enter min-w-0 lg:col-span-7 [--enter-delay:220ms]">
            <HeroWorkbench />
          </div>
        </div>
      </Container>
    </section>
  )
}
