import { ArrowRight, BookOpen, GraduationCap, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

import { Community } from '@/components/landing/Community'
import {
  SEEDED_FALLBACK_PROBLEMS,
  type LandingProblemItem,
} from '@/components/landing/data'
import { Features, type TopicStatItem } from '@/components/landing/Features'
import { FinalCta } from '@/components/landing/FinalCta'
import { Hero } from '@/components/landing/Hero'
import { HowItWorks } from '@/components/landing/HowItWorks'
import { LogoMark } from '@/components/landing/Logo'
import type { Difficulty } from '@/components/landing/primitives'
import { SiteFooter } from '@/components/landing/SiteFooter'
import { SiteNav } from '@/components/landing/SiteNav'
import { Stats, type LivePlatformStats } from '@/components/landing/Stats'
import { Workspace } from '@/components/landing/Workspace'
import { api } from '@/services/api'

function normalizeDifficulty(raw?: string): Difficulty {
  const upper = String(raw || '').toUpperCase()
  if (upper === 'HARD') return 'Hard'
  if (upper === 'MEDIUM') return 'Medium'
  return 'Easy'
}

function buildFallbackStats(): LivePlatformStats {
  return {
    source: 'fallback',
    totalProblems: SEEDED_FALLBACK_PROBLEMS.length,
    difficultySplit: { easy: 100, medium: 0, hard: 0 },
    totalSubmissions: null,
    acceptanceRate: null,
  }
}

function RoleSelectModal({ onClose }: { onClose: () => void }) {
  const navigate = useNavigate()

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="role-modal-title"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-cc-ink/60 p-5 backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="cc-rise-in w-full max-w-[460px] rounded-md border border-cc-ink bg-cc-card p-6 text-cc-foreground shadow-[10px_10px_0_0_var(--cc-ink)] sm:p-8"
      >
        <div className="flex items-center justify-between">
          <p className="flex items-center gap-2 font-cc-mono text-[11px] uppercase tracking-[0.14em] text-cc-signal-ink">
            <span className="size-1.5 bg-cc-signal" />
            Get Started
          </p>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close portal selector"
            className="inline-flex size-8 cursor-pointer items-center justify-center rounded-sm border border-cc-border text-cc-muted-foreground transition-colors hover:border-cc-ink hover:text-cc-foreground"
          >
            <X className="size-4" />
          </button>
        </div>

        <div className="mt-5 flex items-center gap-3">
          <LogoMark className="size-10" />
          <div>
            <h2
              id="role-modal-title"
              className="font-cc-display text-2xl font-semibold leading-tight tracking-tight"
            >
              Continue as
            </h2>
            <p className="text-sm text-cc-muted-foreground">
              Select your portal to create an account on CampusCode
            </p>
          </div>
        </div>

        <div className="mt-6 space-y-3">
          <button
            type="button"
            onClick={() => {
              onClose()
              navigate('/signup')
            }}
            className="group flex w-full cursor-pointer items-center gap-4 rounded-sm border border-cc-border bg-cc-background p-4 text-left transition-colors hover:border-cc-ink hover:bg-cc-accent"
          >
            <span className="flex size-10 shrink-0 items-center justify-center rounded-sm border border-cc-border bg-cc-card text-cc-foreground transition-colors group-hover:border-cc-signal group-hover:bg-cc-signal group-hover:text-cc-signal-foreground">
              <GraduationCap className="size-5" strokeWidth={1.75} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-cc-display text-base font-semibold text-cc-foreground">
                Student Portal
              </span>
              <span className="mt-0.5 block text-xs leading-relaxed text-cc-muted-foreground">
                Practice DSA problems, run code on Judge0 and join contests.
              </span>
            </span>
            <ArrowRight className="size-4 shrink-0 text-cc-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-cc-foreground" />
          </button>

          <button
            type="button"
            onClick={() => {
              onClose()
              navigate('/teacher/signup')
            }}
            className="group flex w-full cursor-pointer items-center gap-4 rounded-sm border border-cc-border bg-cc-background p-4 text-left transition-colors hover:border-cc-ink hover:bg-cc-accent"
          >
            <span className="flex size-10 shrink-0 items-center justify-center rounded-sm border border-cc-border bg-cc-card text-cc-foreground transition-colors group-hover:border-cc-ink group-hover:bg-cc-ink group-hover:text-cc-ink-foreground">
              <BookOpen className="size-5" strokeWidth={1.75} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-cc-display text-base font-semibold text-cc-foreground">
                Teacher Portal
              </span>
              <span className="mt-0.5 block text-xs leading-relaxed text-cc-muted-foreground">
                Create problems, manage test cases, monitor submissions &amp; analytics.
              </span>
            </span>
            <ArrowRight className="size-4 shrink-0 text-cc-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-cc-foreground" />
          </button>
        </div>

        <p className="mt-6 border-t border-cc-border pt-4 text-center font-cc-mono text-xs text-cc-muted-foreground">
          Already have an account?{' '}
          <Link
            to="/login-portal"
            onClick={onClose}
            className="text-cc-signal-ink underline-offset-4 hover:underline"
          >
            Sign in →
          </Link>
        </p>
      </div>
    </div>
  )
}

export function LandingPage() {
  const [roleModalOpen, setRoleModalOpen] = useState(false)
  const [problems, setProblems] = useState<LandingProblemItem[]>(SEEDED_FALLBACK_PROBLEMS)
  const [topics, setTopics] = useState<TopicStatItem[]>([])
  const [stats, setStats] = useState<LivePlatformStats>({
    source: 'loading',
    totalProblems: SEEDED_FALLBACK_PROBLEMS.length,
    difficultySplit: { easy: 100, medium: 0, hard: 0 },
    totalSubmissions: null,
    acceptanceRate: null,
  })

  useEffect(() => {
    let active = true

    async function loadLiveStats() {
      try {
        const res = await api.getProblems({ limit: 50 })
        if (!active) return

        const rawProblems: any[] = res.success && Array.isArray(res.data?.problems)
          ? res.data.problems
          : []

        if (!res.success || rawProblems.length === 0) {
          setStats(buildFallbackStats())
          return
        }

        const mapped: LandingProblemItem[] = rawProblems.map((p) => ({
          id: String(p.id),
          title: String(p.title),
          topic: String(p.category || (Array.isArray(p.tags) && p.tags[0]) || 'Algorithms'),
          level: normalizeDifficulty(p.difficulty),
          acceptance: typeof p.acceptance === 'string' && p.acceptance ? p.acceptance : '—',
          submissionsCount: typeof p.submissionsCount === 'number' ? p.submissionsCount : 0,
        }))

        const count = mapped.length
        const easy = mapped.filter((p) => p.level === 'Easy').length
        const medium = mapped.filter((p) => p.level === 'Medium').length
        const hard = mapped.filter((p) => p.level === 'Hard').length

        const easyPct = Math.round((easy / count) * 100)
        const mediumPct = Math.round((medium / count) * 100)
        const hardPct = Math.max(0, 100 - easyPct - mediumPct)

        const topicCounts = new Map<string, number>()
        for (const p of mapped) {
          topicCounts.set(p.topic, (topicCounts.get(p.topic) || 0) + 1)
        }
        const sortedTopics = Array.from(topicCounts.entries())
          .map(([topic, c]) => ({ topic, count: c }))
          .sort((a, b) => b.count - a.count)

        const totalSubs = mapped.reduce((sum, p) => sum + (p.submissionsCount || 0), 0)
        let weightedAccepted = 0
        let subsWithRate = 0
        for (const p of mapped) {
          const parsed = Number.parseFloat(p.acceptance.replace('%', ''))
          if ((p.submissionsCount || 0) > 0 && Number.isFinite(parsed)) {
            weightedAccepted += (parsed / 100) * (p.submissionsCount || 0)
            subsWithRate += p.submissionsCount || 0
          }
        }
        const acceptanceRate = subsWithRate > 0 ? Math.round((weightedAccepted / subsWithRate) * 100) : null

        const totalLibraryProblems =
          typeof res.data?.stats?.totalProblems === 'number'
            ? res.data.stats.totalProblems
            : count

        setProblems(mapped)
        setTopics(sortedTopics)
        setStats({
          source: 'live',
          totalProblems: totalLibraryProblems,
          difficultySplit: { easy: easyPct, medium: mediumPct, hard: hardPct },
          totalSubmissions: totalSubs,
          acceptanceRate,
        })
      } catch {
        if (active) setStats(buildFallbackStats())
      }
    }

    loadLiveStats()
    return () => {
      active = false
    }
  }, [])

  return (
    <div className="cc-landing min-h-screen bg-cc-background text-cc-foreground">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-sm focus:bg-cc-foreground focus:px-4 focus:py-2 focus:text-cc-background"
      >
        Skip to content
      </a>
      <SiteNav onOpenRoleModal={() => setRoleModalOpen(true)} />
      <main id="main">
        <Hero />
        <Stats stats={stats} />
        <Features
          problems={problems}
          totalProblems={stats.totalProblems}
          isLive={stats.source === 'live'}
          topics={topics}
        />
        <HowItWorks />
        <Workspace />
        <Community />
        <FinalCta />
      </main>
      <SiteFooter />

      {roleModalOpen ? <RoleSelectModal onClose={() => setRoleModalOpen(false)} /> : null}
    </div>
  )
}
