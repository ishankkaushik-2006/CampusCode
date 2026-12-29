import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, BookOpen, Check, GraduationCap, Menu, ShieldCheck, X } from 'lucide-react'
import { BrandLogo, PageEyebrow } from '../components/ui/PlatformUI'

export function LoginEntryPage() {
  const navigate = useNavigate()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  return (
    <div
      className="relative flex min-h-screen flex-col"
      style={{
        backgroundColor: 'var(--cc-background)',
        color: 'var(--cc-foreground)',
        fontFamily: 'var(--font-body)',
      }}
    >
      {/* Subtle ruled guides */}
      <div
        aria-hidden="true"
        className="cc-grid-guides pointer-events-none fixed inset-y-0 left-1/2 w-full max-w-[1200px] -translate-x-1/2 border-r border-[var(--cc-border)] opacity-50"
      />

      {/* Sticky Header matching landing SiteNav */}
      <header
        className="sticky top-0 z-40 border-b border-[var(--cc-border)]"
        style={{
          backgroundColor: 'color-mix(in oklab, var(--cc-background) 92%, transparent)',
          backdropFilter: 'blur(12px)',
        }}
      >
        <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-6 px-5 sm:px-8">
          <BrandLogo size={32} to="/" />

          <nav aria-label="Primary" className="hidden md:block">
            <ul className="flex items-center gap-1">
              {[
                { label: 'Home', to: '/' },
                { label: 'Problems', to: '/problems' },
                { label: 'Contests', to: '/contests' },
                { label: 'Leaderboard', to: '/leaderboard' },
              ].map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="rounded-sm px-3.5 py-2 text-sm font-medium text-[var(--cc-muted-foreground)] transition-colors hover:text-[var(--cc-foreground)]"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="hidden items-center gap-3 md:flex">
            <span className="rounded-sm border border-[var(--cc-border)] bg-[var(--cc-card)] px-2.5 py-1 font-cc-mono text-[11px] uppercase tracking-[0.1em] text-[var(--cc-muted-foreground)]">
              <span className="mr-1.5 inline-block size-1.5 bg-[var(--cc-signal)] align-middle" />
              Portal Selection
            </span>
            <button
              type="button"
              onClick={() => navigate('/signup')}
              className="btn btn-primary"
            >
              Get Started
            </button>
          </div>

          <button
            type="button"
            className="inline-flex size-10 cursor-pointer items-center justify-center rounded-sm border border-[var(--cc-border)] text-[var(--cc-foreground)] hover:bg-[var(--cc-accent)] md:hidden"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
          >
            {mobileMenuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="border-t border-[var(--cc-border)] bg-[var(--cc-background)] px-5 py-4 md:hidden">
            <div className="flex flex-col divide-y divide-[var(--cc-border)]">
              {[
                { label: 'Home', to: '/' },
                { label: 'Problems', to: '/problems' },
                { label: 'Contests', to: '/contests' },
                { label: 'Leaderboard', to: '/leaderboard' },
              ].map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-3 text-base font-medium text-[var(--cc-foreground)]"
                >
                  {item.label}
                </Link>
              ))}
            </div>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false)
                navigate('/signup')
              }}
              className="btn btn-primary mt-4 w-full"
            >
              Get Started
            </button>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="relative z-10 mx-auto flex w-full max-w-[1040px] flex-1 flex-col items-center justify-center px-5 py-12 sm:px-8 sm:py-16">
        <div className="mb-10 text-center">
          <div className="mb-4 flex justify-center">
            <PageEyebrow>Choose your portal</PageEyebrow>
          </div>
          <h1
            className="font-cc-display font-bold tracking-tight text-[var(--cc-foreground)]"
            style={{ fontSize: 'clamp(2.1rem, 4.2vw, 3.1rem)', lineHeight: 1.05, letterSpacing: '-0.03em' }}
          >
            Welcome to{' '}
            <span className="relative whitespace-nowrap">
              CampusCode
              <span
                aria-hidden="true"
                className="absolute inset-x-0 -bottom-1 h-[0.12em] bg-[var(--cc-signal)]"
              />
            </span>
          </h1>
          <p className="mx-auto mt-4 max-w-[540px] text-base leading-relaxed text-[var(--cc-muted-foreground)]">
            Select your account type below to sign in to your student coding environment or faculty
            management panel.
          </p>
        </div>

        <div className="grid w-full grid-cols-1 gap-6 md:grid-cols-2">
          {/* Student Portal Card */}
          <article
            className="group flex flex-col rounded-md border border-[var(--cc-ink)] bg-[var(--cc-card)] p-7 transition-transform duration-150 hover:-translate-y-0.5 sm:p-8"
            style={{ boxShadow: '6px 6px 0 0 var(--cc-border)' }}
          >
            <div className="mb-6 flex items-center justify-between gap-4">
              <span className="inline-flex size-12 items-center justify-center rounded-sm border border-[var(--cc-border)] bg-[var(--cc-surface)] text-[var(--cc-foreground)] transition-colors group-hover:border-[var(--cc-signal)] group-hover:bg-[var(--cc-signal)] group-hover:text-[var(--cc-signal-foreground)]">
                <GraduationCap className="size-6" strokeWidth={1.75} />
              </span>
              <span className="rounded-sm border border-[var(--cc-border)] bg-[var(--cc-surface)] px-2.5 py-1 font-cc-mono text-[10.5px] font-medium uppercase tracking-[0.1em] text-[var(--cc-signal-ink)]">
                Student Access
              </span>
            </div>

            <h2 className="font-cc-display text-2xl font-semibold tracking-tight text-[var(--cc-foreground)]">
              Student Login
            </h2>
            <p className="mt-2.5 flex-1 text-sm leading-relaxed text-[var(--cc-muted-foreground)]">
              Practice DSA problems, run and submit solutions via Judge0, join contests, and track
              your progress over time.
            </p>

            <ul className="my-6 space-y-2.5 border-y border-[var(--cc-border)] py-5 text-sm text-[var(--cc-foreground)]">
              {[
                'Topic-tagged DSA problem library',
                'Live Judge0 execution & sample test cases',
                'Submission history & progress dashboard',
              ].map((line) => (
                <li key={line} className="flex items-center gap-2.5">
                  <Check className="size-4 shrink-0 text-[var(--cc-pass-ink)]" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>

            <button
              type="button"
              onClick={() => navigate('/login')}
              className="btn btn-signal w-full py-3 text-sm"
            >
              <span>Student Login</span>
              <ArrowRight className="size-4" />
            </button>

            <p className="mt-4 text-center text-xs text-[var(--cc-muted-foreground)]">
              New student?{' '}
              <Link
                to="/signup"
                className="font-semibold text-[var(--cc-signal-ink)] underline-offset-4 hover:underline"
              >
                Create a student account →
              </Link>
            </p>
          </article>

          {/* Teacher Portal Card */}
          <article
            className="group flex flex-col rounded-md border border-[var(--cc-ink)] bg-[var(--cc-card)] p-7 transition-transform duration-150 hover:-translate-y-0.5 sm:p-8"
            style={{ boxShadow: '6px 6px 0 0 var(--cc-border)' }}
          >
            <div className="mb-6 flex items-center justify-between gap-4">
              <span className="inline-flex size-12 items-center justify-center rounded-sm border border-[var(--cc-border)] bg-[var(--cc-surface)] text-[var(--cc-foreground)] transition-colors group-hover:border-[var(--cc-ink)] group-hover:bg-[var(--cc-ink)] group-hover:text-[var(--cc-ink-foreground)]">
                <BookOpen className="size-6" strokeWidth={1.75} />
              </span>
              <span className="rounded-sm border border-[var(--cc-border)] bg-[var(--cc-surface)] px-2.5 py-1 font-cc-mono text-[10.5px] font-medium uppercase tracking-[0.1em] text-[var(--cc-foreground)]">
                Faculty &amp; Admin
              </span>
            </div>

            <h2 className="font-cc-display text-2xl font-semibold tracking-tight text-[var(--cc-foreground)]">
              Teacher Login
            </h2>
            <p className="mt-2.5 flex-1 text-sm leading-relaxed text-[var(--cc-muted-foreground)]">
              Author and publish coding problems, configure sample and hidden test cases, manage
              contests, and inspect student submissions.
            </p>

            <ul className="my-6 space-y-2.5 border-y border-[var(--cc-border)] py-5 text-sm text-[var(--cc-foreground)]">
              {[
                'Problem authoring & test-case management',
                'Student submission monitoring & code viewer',
                'Classroom roster & analytics overview',
              ].map((line) => (
                <li key={line} className="flex items-center gap-2.5">
                  <Check className="size-4 shrink-0 text-[var(--cc-pass-ink)]" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>

            <button
              type="button"
              onClick={() => navigate('/teacher/login')}
              className="btn btn-primary w-full py-3 text-sm"
            >
              <span>Teacher Login</span>
              <ArrowRight className="size-4" />
            </button>

            <p className="mt-4 text-center text-xs text-[var(--cc-muted-foreground)]">
              New faculty member?{' '}
              <Link
                to="/teacher/signup"
                className="font-semibold text-[var(--cc-foreground)] underline-offset-4 hover:underline"
              >
                Create a teacher account →
              </Link>
            </p>
          </article>
        </div>

        {/* Security Trust Strip */}
        <div className="mt-10 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 rounded-sm border border-[var(--cc-border)] bg-[var(--cc-surface)] px-5 py-3 font-cc-mono text-[11px] text-[var(--cc-muted-foreground)]">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="size-3.5 text-[var(--cc-pass-ink)]" />
            Role-based access control
          </span>
          <span aria-hidden="true" className="opacity-35">/</span>
          <span>PostgreSQL &amp; Prisma</span>
          <span aria-hidden="true" className="opacity-35">/</span>
          <span>JWT authenticated portals</span>
        </div>
      </main>

      <footer className="relative z-10 border-t border-[var(--cc-border)] py-5 text-center font-cc-mono text-[11px] text-[var(--cc-muted-foreground)]">
        © {new Date().getFullYear()} CampusCode. All rights reserved.
      </footer>
    </div>
  )
}
