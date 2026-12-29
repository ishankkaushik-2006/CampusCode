import { Link } from 'react-router-dom'

import { NAV_LINKS } from './data'
import { Logo } from './Logo'
import { Container } from './primitives'

const PLATFORM_LINKS = [
  { label: 'Practice Problems', to: '/problems' },
  { label: 'Contests', to: '/contests' },
  { label: 'Leaderboard', to: '/leaderboard' },
  { label: 'Submissions', to: '/submissions' },
] as const

const PORTAL_LINKS = [
  { label: 'Portal Selection', to: '/login-portal' },
  { label: 'Student Login', to: '/login' },
  { label: 'Student Sign Up', to: '/signup' },
  { label: 'Teacher Login', to: '/teacher/login' },
  { label: 'Teacher Sign Up', to: '/teacher/signup' },
] as const

const linkClass =
  'text-sm text-cc-ink-muted transition-colors hover:text-cc-ink-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cc-signal'

export function SiteFooter() {
  return (
    <footer className="bg-cc-ink text-cc-ink-foreground">
      <Container className="py-16">
        <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-12 lg:gap-8">
          <div className="sm:col-span-2 lg:col-span-4">
            <Logo inverted />
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-cc-ink-muted">
              A college-focused online coding platform for practicing Data Structures and
              Algorithms, automated Judge0 evaluation, contests, and progress tracking.
            </p>
          </div>

          <nav aria-label="Quick links" className="lg:col-span-2 lg:col-start-6">
            <h2 className="font-cc-mono text-xs uppercase tracking-[0.14em] text-cc-ink-muted">
              Quick links
            </h2>
            <ul className="mt-4 space-y-3">
              {NAV_LINKS.map((l) => (
                <li key={l.label}>
                  <a href={l.href} className={linkClass}>
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Platform" className="lg:col-span-2">
            <h2 className="font-cc-mono text-xs uppercase tracking-[0.14em] text-cc-ink-muted">
              Platform
            </h2>
            <ul className="mt-4 space-y-3">
              {PLATFORM_LINKS.map((l) => (
                <li key={l.label}>
                  <Link to={l.to} className={linkClass}>
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Portals" className="sm:col-span-2 lg:col-span-3">
            <h2 className="font-cc-mono text-xs uppercase tracking-[0.14em] text-cc-ink-muted">
              Portals
            </h2>
            <ul className="mt-4 space-y-3">
              {PORTAL_LINKS.map((l) => (
                <li key={l.label}>
                  <Link to={l.to} className={linkClass}>
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="mt-14 flex flex-col gap-3 border-t border-cc-ink-line pt-6 font-cc-mono text-xs text-cc-ink-muted sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} CampusCode. All rights reserved.</p>
          <p>Built for college DSA practice.</p>
        </div>
      </Container>
    </footer>
  )
}
