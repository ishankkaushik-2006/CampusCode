import type { CSSProperties, ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { CampusCodeMark } from '@/components/CampusCodeLogo'
import { cn } from '@/lib/utils'

/* ── Brand Identity (unified CampusCode folded bracket-C mark) ── */

export function BrandLogo({
  size = 32,
  inverted = false,
  badge,
  to = '/',
  className,
}: {
  size?: number
  inverted?: boolean
  badge?: string
  to?: string | null
  className?: string
}) {
  const inner = (
    <span className={cn('inline-flex shrink-0 items-center gap-2.5 whitespace-nowrap', className)}>
      <span
        className="inline-flex shrink-0 items-center justify-center"
        style={{ width: size, height: size }}
      >
        <CampusCodeMark inverted={inverted} className="size-full" title="CampusCode" />
      </span>
      <span
        className="font-cc-display font-semibold leading-none"
        style={{
          fontSize: size >= 38 ? '1.25rem' : size <= 28 ? '1.05rem' : '1.125rem',
          color: inverted ? 'var(--cc-ink-foreground)' : 'var(--cc-foreground)',
          letterSpacing: '-0.02em',
        }}
      >
        Campus
        <span
          style={{
            backgroundImage: inverted
              ? 'linear-gradient(135deg, #A78BFA 0%, #818CF8 50%, #38BDF8 100%)'
              : 'linear-gradient(135deg, #7C3AED 0%, #4F46E5 50%, #2563EB 100%)',
            WebkitBackgroundClip: 'text',
            backgroundClip: 'text',
            color: 'transparent',
          }}
        >
          Code
        </span>
      </span>
      {badge ? (
        <span
          className="font-cc-mono uppercase"
          style={{
            fontSize: '10px',
            fontWeight: 600,
            letterSpacing: '0.1em',
            padding: '2px 6px',
            borderRadius: '3px',
            border: '1px solid var(--cc-border)',
            background: 'var(--cc-surface)',
            color: 'var(--cc-muted-foreground)',
          }}
        >
          {badge}
        </span>
      ) : null}
    </span>
  )

  if (to === null) return inner
  return (
    <Link to={to} style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center' }}>
      {inner}
    </Link>
  )
}

/* ── Badges ── */

export function DifficultyBadge({ level }: { level?: string }) {
  const norm = String(level || 'Easy').toUpperCase()
  const label = norm === 'HARD' ? 'Hard' : norm === 'MEDIUM' ? 'Medium' : 'Easy'
  const palette =
    norm === 'HARD'
      ? { color: 'var(--cc-destructive)', border: 'color-mix(in oklab, var(--cc-destructive) 35%, transparent)', bg: 'color-mix(in oklab, var(--cc-destructive) 9%, transparent)' }
      : norm === 'MEDIUM'
        ? { color: 'var(--cc-signal-ink)', border: 'color-mix(in oklab, var(--cc-signal) 40%, transparent)', bg: 'color-mix(in oklab, var(--cc-signal) 10%, transparent)' }
        : { color: 'var(--cc-pass-ink)', border: 'color-mix(in oklab, var(--cc-pass-ink) 35%, transparent)', bg: 'color-mix(in oklab, var(--cc-pass) 16%, transparent)' }

  return (
    <span
      className="font-cc-mono"
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        padding: '2px 8px',
        borderRadius: '3px',
        fontSize: '11px',
        fontWeight: 500,
        color: palette.color,
        background: palette.bg,
        border: `1px solid ${palette.border}`,
        whiteSpace: 'nowrap',
      }}
    >
      {label}
    </span>
  )
}

export function VerdictBadge({ status }: { status?: string }) {
  const norm = String(status || '').toUpperCase().replace(/_/g, ' ')
  const isAccepted = norm === 'ACCEPTED' || norm === 'AC'
  const isWarn = norm.includes('TIME') || norm.includes('PENDING') || norm.includes('LIMIT') || norm.includes('JUDG') || norm.includes('QUEUE')
  const isFail = norm.includes('WRONG') || norm.includes('ERROR') || norm.includes('FAIL')

  const color = isAccepted
    ? 'var(--cc-pass-ink)'
    : isWarn
      ? 'var(--cc-signal-ink)'
      : isFail
        ? 'var(--cc-destructive)'
        : 'var(--cc-muted-foreground)'

  const bg = isAccepted
    ? 'color-mix(in oklab, var(--cc-pass) 16%, transparent)'
    : isWarn
      ? 'color-mix(in oklab, var(--cc-signal) 12%, transparent)'
      : isFail
        ? 'color-mix(in oklab, var(--cc-destructive) 10%, transparent)'
        : 'var(--cc-surface)'

  const border = isAccepted
    ? 'color-mix(in oklab, var(--cc-pass-ink) 35%, transparent)'
    : isWarn
      ? 'color-mix(in oklab, var(--cc-signal) 38%, transparent)'
      : isFail
        ? 'color-mix(in oklab, var(--cc-destructive) 32%, transparent)'
        : 'var(--cc-border)'

  const dot = isAccepted
    ? 'var(--cc-pass)'
    : isWarn
      ? 'var(--cc-warn)'
      : isFail
        ? 'var(--cc-fail)'
        : 'var(--cc-muted-foreground)'

  return (
    <span
      className="font-cc-mono"
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '6px',
        padding: '3px 9px',
        borderRadius: '3px',
        fontSize: '11.5px',
        fontWeight: 500,
        color,
        background: bg,
        border: `1px solid ${border}`,
        whiteSpace: 'nowrap',
      }}
    >
      <span style={{ width: 6, height: 6, borderRadius: '999px', background: dot, flexShrink: 0 }} />
      {status || 'Unknown'}
    </span>
  )
}

/* ── Eyebrow / Page Heading ── */

export function PageEyebrow({
  index,
  children,
  className,
}: {
  index?: string
  children: ReactNode
  className?: string
}) {
  return (
    <p
      className={cn('font-cc-mono uppercase', className)}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '10px',
        fontSize: '11px',
        letterSpacing: '0.14em',
        color: 'var(--cc-muted-foreground)',
        margin: 0,
      }}
    >
      {index ? <span style={{ color: 'var(--cc-signal-ink)', fontWeight: 600 }}>{index}</span> : null}
      {index ? (
        <span aria-hidden="true" style={{ height: 1, width: 24, background: 'currentColor', opacity: 0.4 }} />
      ) : (
        <span aria-hidden="true" style={{ width: 6, height: 6, background: 'var(--cc-signal)' }} />
      )}
      <span>{children}</span>
    </p>
  )
}

/* ── Reusable Form & Surface Styles ── */

export const ccSurfaceStyle: CSSProperties = {
  background: 'var(--cc-card)',
  border: '1px solid var(--cc-border)',
  borderRadius: '6px',
}

export const ccInputStyle: CSSProperties = {
  width: '100%',
  padding: '10px 13px',
  borderRadius: '4px',
  background: 'var(--cc-background)',
  border: '1px solid var(--cc-border)',
  color: 'var(--cc-foreground)',
  fontFamily: 'var(--font-cc-sans)',
  fontSize: '0.9rem',
  outline: 'none',
  transition: 'border-color 0.15s ease, box-shadow 0.15s ease',
}

export const ccLabelStyle: CSSProperties = {
  display: 'block',
  fontFamily: 'var(--font-cc-mono)',
  fontSize: '11px',
  fontWeight: 500,
  textTransform: 'uppercase',
  letterSpacing: '0.08em',
  color: 'var(--cc-muted-foreground)',
  marginBottom: '6px',
}

export const ccPrimaryBtnStyle: CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '8px',
  padding: '10px 18px',
  borderRadius: '4px',
  background: 'var(--cc-ink)',
  color: 'var(--cc-ink-foreground)',
  border: '1px solid var(--cc-ink)',
  fontFamily: 'var(--font-cc-sans)',
  fontSize: '0.88rem',
  fontWeight: 600,
  cursor: 'pointer',
  transition: 'background-color 0.15s ease, color 0.15s ease, border-color 0.15s ease',
  whiteSpace: 'nowrap',
}

export const ccSignalBtnStyle: CSSProperties = {
  ...ccPrimaryBtnStyle,
  background: 'var(--cc-signal)',
  color: 'var(--cc-signal-foreground)',
  border: '1px solid var(--cc-signal)',
}

export const ccOutlineBtnStyle: CSSProperties = {
  ...ccPrimaryBtnStyle,
  background: 'transparent',
  color: 'var(--cc-foreground)',
  border: '1px solid var(--cc-border)',
}

export const ccErrorAlertStyle: CSSProperties = {
  padding: '11px 14px',
  borderRadius: '4px',
  background: 'color-mix(in oklab, var(--cc-destructive) 9%, transparent)',
  border: '1px solid color-mix(in oklab, var(--cc-destructive) 32%, transparent)',
  color: 'var(--cc-destructive)',
  fontSize: '0.85rem',
  lineHeight: 1.5,
}

export const ccSuccessAlertStyle: CSSProperties = {
  padding: '11px 14px',
  borderRadius: '4px',
  background: 'color-mix(in oklab, var(--cc-pass) 15%, transparent)',
  border: '1px solid color-mix(in oklab, var(--cc-pass-ink) 35%, transparent)',
  color: 'var(--cc-pass-ink)',
  fontSize: '0.85rem',
  lineHeight: 1.5,
}
