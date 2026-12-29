import { useState, useEffect, useCallback } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  AlertCircle,
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Circle,
  Search,
  X,
} from 'lucide-react'
import { AppHeader } from '../components/AppHeader'
import { api, getAuthToken } from '../services/api'
import { DifficultyBadge, PageEyebrow } from '../components/ui/PlatformUI'

interface ProblemItem {
  id: string
  slug?: string
  title: string
  difficulty: 'Easy' | 'Medium' | 'Hard'
  category: string
  tags: string[]
  acceptance: string
  submissionsCount: number
  solvedStatus: 'Solved' | 'Attempted' | 'Unsolved'
}

const TOPICS = [
  'All',
  'Arrays',
  'Strings',
  'Hashing',
  'Linked Lists',
  'Binary Search',
  'Sorting',
  'Trees',
  'Dynamic Programming',
  'Graphs',
] as const

const SORT_OPTIONS = [
  { label: 'Newest', sortBy: 'createdAt', order: 'desc' },
  { label: 'Title (A-Z)', sortBy: 'title', order: 'asc' },
  { label: 'Difficulty (Easy → Hard)', sortBy: 'difficulty', order: 'asc' },
  { label: 'Acceptance (High → Low)', sortBy: 'acceptance', order: 'desc' },
]

export function ProblemsPage() {
  const navigate = useNavigate()
  const token = getAuthToken()
  const isAuthenticated = Boolean(token)

  const [problems, setProblems] = useState<ProblemItem[]>([])
  const [loading, setLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)

  // Filters & Query State
  const [searchTerm, setSearchTerm] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [selectedDifficulty, setSelectedDifficulty] = useState<'All' | 'Easy' | 'Medium' | 'Hard'>('All')
  const [selectedTopic, setSelectedTopic] = useState<string>('All')
  const [selectedStatus, setSelectedStatus] = useState<'All' | 'Solved' | 'Unsolved'>('All')
  const [sortIndex, setSortIndex] = useState(0)

  // Pagination & Server Stats
  const [page, setPage] = useState(1)
  const [pageSize] = useState(10)
  const [pagination, setPagination] = useState({ total: 0, totalPages: 1 })
  const [stats, setStats] = useState<{ totalProblems: number; userSolvedCount: number | null }>({
    totalProblems: 0,
    userSolvedCount: null,
  })

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchTerm)
      setPage(1)
    }, 300)
    return () => clearTimeout(timer)
  }, [searchTerm])

  const fetchProblems = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const currentSort = SORT_OPTIONS[sortIndex]
      const res = await api.getProblems({
        page,
        limit: pageSize,
        search: debouncedSearch.trim() || undefined,
        difficulty: selectedDifficulty !== 'All' ? selectedDifficulty : undefined,
        topic: selectedTopic !== 'All' ? selectedTopic : undefined,
        status: selectedStatus !== 'All' ? selectedStatus : undefined,
        sortBy: currentSort.sortBy,
        order: currentSort.order,
      })

      if (res.success && res.data?.problems) {
        const fetchedProbs: ProblemItem[] = res.data.problems.map((p: any) => ({
          id: p.id,
          slug: p.slug,
          title: p.title,
          difficulty: (p.difficulty ? p.difficulty.charAt(0) + p.difficulty.slice(1).toLowerCase() : 'Easy') as any,
          category: p.category || 'Algorithms',
          tags: Array.isArray(p.tags) && p.tags.length > 0 ? p.tags : ['DSA'],
          acceptance: p.acceptance || '—',
          submissionsCount: p.submissionsCount || 0,
          solvedStatus: p.solvedStatus || 'Unsolved',
        }))

        setProblems(fetchedProbs)
        setPagination({
          total: res.data.pagination?.total ?? fetchedProbs.length,
          totalPages: res.data.pagination?.totalPages ?? 1,
        })
        if (res.data.stats) {
          setStats({
            totalProblems: res.data.stats.totalProblems ?? fetchedProbs.length,
            userSolvedCount: res.data.stats.userSolvedCount ?? null,
          })
        }
      } else {
        setError(res.message || 'Failed to load problems from server.')
      }
    } catch (err: any) {
      setError(err.message || 'Network error occurred while fetching problems.')
    } finally {
      setLoading(false)
    }
  }, [page, pageSize, debouncedSearch, selectedDifficulty, selectedTopic, selectedStatus, sortIndex])

  useEffect(() => {
    fetchProblems()
  }, [fetchProblems])

  const handleDifficultyChange = (diff: 'All' | 'Easy' | 'Medium' | 'Hard') => {
    setSelectedDifficulty(diff)
    setPage(1)
  }

  const handleTopicChange = (topic: string) => {
    setSelectedTopic(topic)
    setPage(1)
  }

  const handleStatusChange = (status: 'All' | 'Solved' | 'Unsolved') => {
    setSelectedStatus(status)
    setPage(1)
  }

  const clearAllFilters = () => {
    setSearchTerm('')
    setDebouncedSearch('')
    setSelectedDifficulty('All')
    setSelectedTopic('All')
    setSelectedStatus('All')
    setSortIndex(0)
    setPage(1)
  }

  return (
    <div className="min-h-screen bg-[var(--cc-background)] text-[var(--cc-foreground)]">
      <AppHeader activeTab="/problems" />

      <main className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        {/* Banner with real DB-backed counts */}
        <div
          className="mb-8 flex flex-wrap items-center justify-between gap-6 rounded-md border border-[var(--cc-border)] bg-[var(--cc-card)] p-6 sm:p-8"
          style={{ boxShadow: '5px 5px 0 0 var(--cc-border)' }}
        >
          <div>
            <div className="mb-3">
              <PageEyebrow>Practice Set</PageEyebrow>
            </div>
            <h1 className="font-cc-display text-3xl font-semibold tracking-tight text-[var(--cc-foreground)]">
              Problem Library
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-[var(--cc-muted-foreground)]">
              Filter by topic, difficulty, or solved status. Open any problem in the Judge0-powered
              editor to run tests and submit solutions.
            </p>
          </div>

          <div className="flex flex-wrap gap-px overflow-hidden rounded-sm border border-[var(--cc-border)] bg-[var(--cc-border)]">
            <div className="min-w-[118px] bg-[var(--cc-background)] px-5 py-3 text-center">
              <div className="font-cc-display text-2xl font-semibold tabular-nums text-[var(--cc-foreground)]">
                {stats.totalProblems}
              </div>
              <div className="mt-0.5 font-cc-mono text-[10.5px] uppercase tracking-wider text-[var(--cc-muted-foreground)]">
                Total
              </div>
            </div>
            {isAuthenticated && (
              <div className="min-w-[118px] bg-[var(--cc-background)] px-5 py-3 text-center">
                <div className="font-cc-display text-2xl font-semibold tabular-nums text-[var(--cc-pass-ink)]">
                  {stats.userSolvedCount !== null ? stats.userSolvedCount : '0'}
                </div>
                <div className="mt-0.5 font-cc-mono text-[10.5px] uppercase tracking-wider text-[var(--cc-muted-foreground)]">
                  Solved
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Filters Toolbar */}
        <div className="mb-6 flex flex-col gap-3.5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            {/* Search */}
            <div className="relative min-w-[240px] flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[var(--cc-muted-foreground)]" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search problem title, topic, or ID..."
                aria-label="Search problems"
                className="w-full rounded-sm border border-[var(--cc-border)] bg-[var(--cc-card)] py-2.5 pl-9 pr-9 text-sm text-[var(--cc-foreground)] placeholder:text-[var(--cc-muted-foreground)]"
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer p-1 text-[var(--cc-muted-foreground)] hover:text-[var(--cc-foreground)]"
                >
                  <X className="size-3.5" />
                </button>
              )}
            </div>

            {/* Difficulty Tabs */}
            <div className="flex rounded-sm border border-[var(--cc-border)] bg-[var(--cc-surface)] p-1">
              {(['All', 'Easy', 'Medium', 'Hard'] as const).map((diff) => {
                const isSel = selectedDifficulty === diff
                return (
                  <button
                    key={diff}
                    type="button"
                    onClick={() => handleDifficultyChange(diff)}
                    className="cursor-pointer rounded-[3px] px-3 py-1.5 font-cc-mono text-xs font-medium transition-colors"
                    style={{
                      color: isSel ? 'var(--cc-ink-foreground)' : 'var(--cc-muted-foreground)',
                      background: isSel ? 'var(--cc-ink)' : 'transparent',
                    }}
                  >
                    {diff}
                  </button>
                )
              })}
            </div>

            {/* Status Tabs */}
            {isAuthenticated && (
              <div className="flex rounded-sm border border-[var(--cc-border)] bg-[var(--cc-surface)] p-1">
                {(['All', 'Solved', 'Unsolved'] as const).map((st) => {
                  const isSel = selectedStatus === st
                  return (
                    <button
                      key={st}
                      type="button"
                      onClick={() => handleStatusChange(st)}
                      className="cursor-pointer rounded-[3px] px-3 py-1.5 font-cc-mono text-xs font-medium transition-colors"
                      style={{
                        color: isSel ? 'var(--cc-signal-foreground)' : 'var(--cc-muted-foreground)',
                        background: isSel ? 'var(--cc-signal)' : 'transparent',
                      }}
                    >
                      {st}
                    </button>
                  )
                })}
              </div>
            )}

            {/* Sort */}
            <div className="flex items-center gap-2">
              <span className="font-cc-mono text-[11px] uppercase tracking-wider text-[var(--cc-muted-foreground)]">
                Sort
              </span>
              <select
                value={sortIndex}
                onChange={(e) => {
                  setSortIndex(Number(e.target.value))
                  setPage(1)
                }}
                aria-label="Sort problems"
                className="cursor-pointer rounded-sm border border-[var(--cc-border)] bg-[var(--cc-card)] px-3 py-2 font-cc-mono text-xs text-[var(--cc-foreground)]"
              >
                {SORT_OPTIONS.map((opt, i) => (
                  <option key={i} value={i}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Topic Chips */}
          <div className="flex gap-2 overflow-x-auto pb-1">
            {TOPICS.map((topic) => {
              const isSel = selectedTopic === topic
              return (
                <button
                  key={topic}
                  type="button"
                  onClick={() => handleTopicChange(topic)}
                  className="cursor-pointer whitespace-nowrap rounded-sm border px-3 py-1 font-cc-mono text-[11.5px] transition-colors"
                  style={{
                    color: isSel ? 'var(--cc-ink-foreground)' : 'var(--cc-muted-foreground)',
                    background: isSel ? 'var(--cc-ink)' : 'var(--cc-card)',
                    borderColor: isSel ? 'var(--cc-ink)' : 'var(--cc-border)',
                  }}
                >
                  {topic === 'All' ? 'All Topics' : topic}
                </button>
              )
            })}
          </div>
        </div>

        {/* Problems Table */}
        <div className="overflow-hidden rounded-md border border-[var(--cc-border)] bg-[var(--cc-card)]">
          <div className="overflow-x-auto">
            <table className="sub-table">
              <thead>
                <tr>
                  <th style={{ width: '115px' }}>Status</th>
                  <th>Title</th>
                  <th style={{ width: '115px' }}>Difficulty</th>
                  <th>Tags</th>
                  <th style={{ width: '120px' }}>Acceptance</th>
                  <th style={{ textAlign: 'right', width: '120px' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {loading &&
                  [1, 2, 3, 4, 5].map((idx) => (
                    <tr key={idx}>
                      <td><div className="skeleton h-4 w-16" /></td>
                      <td><div className="skeleton h-4 w-48" /></td>
                      <td><div className="skeleton h-5 w-14" /></td>
                      <td><div className="skeleton h-4 w-36" /></td>
                      <td><div className="skeleton h-4 w-12" /></td>
                      <td style={{ textAlign: 'right' }}><div className="skeleton ml-auto h-7 w-16" /></td>
                    </tr>
                  ))}

                {!loading && error && (
                  <tr>
                    <td colSpan={6} className="py-14 text-center">
                      <AlertCircle className="mx-auto mb-3 size-7 text-[var(--cc-destructive)]" />
                      <div className="font-cc-display text-base font-semibold text-[var(--cc-destructive)]">
                        {error}
                      </div>
                      <button
                        type="button"
                        onClick={() => fetchProblems()}
                        className="btn btn-ghost mt-4"
                      >
                        Retry Request
                      </button>
                    </td>
                  </tr>
                )}

                {!loading && !error && problems.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-14 text-center">
                      <Search className="mx-auto mb-3 size-7 text-[var(--cc-muted-foreground)]" strokeWidth={1.5} />
                      <div className="font-cc-display text-base font-semibold text-[var(--cc-foreground)]">
                        No problems match your current criteria
                      </div>
                      <p className="mt-1 text-sm text-[var(--cc-muted-foreground)]">
                        Try adjusting your search query, difficulty, or topic filter.
                      </p>
                      <button
                        type="button"
                        onClick={clearAllFilters}
                        className="btn btn-primary mt-4"
                      >
                        Clear All Filters
                      </button>
                    </td>
                  </tr>
                )}

                {!loading &&
                  !error &&
                  problems.map((prob) => (
                    <tr key={prob.id}>
                      <td>
                        {prob.solvedStatus === 'Solved' && (
                          <span className="inline-flex items-center gap-1.5 font-cc-mono text-xs font-medium text-[var(--cc-pass-ink)]">
                            <Check className="size-3.5" /> Solved
                          </span>
                        )}
                        {prob.solvedStatus === 'Attempted' && (
                          <span className="inline-flex items-center gap-1.5 font-cc-mono text-xs font-medium text-[var(--cc-signal-ink)]">
                            <Circle className="size-2.5 fill-current" /> Attempted
                          </span>
                        )}
                        {prob.solvedStatus === 'Unsolved' && (
                          <span className="font-cc-mono text-xs text-[var(--cc-muted-foreground)]">—</span>
                        )}
                      </td>

                      <td>
                        <Link
                          to={`/problems/${prob.id}`}
                          className="font-cc-display text-[15px] font-semibold text-[var(--cc-foreground)] hover:text-[var(--cc-signal-ink)]"
                        >
                          {prob.title}
                        </Link>
                      </td>

                      <td>
                        <DifficultyBadge level={prob.difficulty} />
                      </td>

                      <td>
                        <div className="flex flex-wrap gap-1.5">
                          {prob.tags.map((t) => (
                            <span key={t} className="prob-tag">
                              {t}
                            </span>
                          ))}
                        </div>
                      </td>

                      <td className="font-cc-mono text-xs text-[var(--cc-muted-foreground)]">
                        <div>{prob.acceptance}</div>
                        {prob.submissionsCount > 0 && (
                          <div className="mt-0.5 text-[10.5px] opacity-75">
                            {prob.submissionsCount} sub{prob.submissionsCount === 1 ? '' : 's'}
                          </div>
                        )}
                      </td>

                      <td style={{ textAlign: 'right' }}>
                        <button
                          type="button"
                          onClick={() => navigate(`/problems/${prob.id}`)}
                          className="btn btn-signal"
                          style={{ padding: '6px 13px', fontSize: '12px' }}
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

          {/* Pagination */}
          {!loading && !error && pagination.total > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--cc-border)] bg-[var(--cc-surface)] px-5 py-3">
              <div className="font-cc-mono text-xs text-[var(--cc-muted-foreground)]">
                Showing {(page - 1) * pageSize + 1}–{Math.min(page * pageSize, pagination.total)} of{' '}
                {pagination.total} problems
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="btn btn-ghost"
                  style={{
                    padding: '5px 12px',
                    fontSize: '12px',
                    opacity: page <= 1 ? 0.45 : 1,
                    cursor: page <= 1 ? 'not-allowed' : 'pointer',
                  }}
                >
                  <ChevronLeft className="size-3.5" /> Previous
                </button>
                <span className="px-2 font-cc-mono text-xs text-[var(--cc-muted-foreground)]">
                  Page {page} of {pagination.totalPages}
                </span>
                <button
                  type="button"
                  disabled={page >= pagination.totalPages}
                  onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
                  className="btn btn-ghost"
                  style={{
                    padding: '5px 12px',
                    fontSize: '12px',
                    opacity: page >= pagination.totalPages ? 0.45 : 1,
                    cursor: page >= pagination.totalPages ? 'not-allowed' : 'pointer',
                  }}
                >
                  Next <ChevronRight className="size-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
