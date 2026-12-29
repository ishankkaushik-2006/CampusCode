import React from 'react'
import { BrandLogo, PageEyebrow } from './ui/PlatformUI'

interface AuthLayoutProps {
  children: React.ReactNode
  title: string
  subtitle: string
  eyebrow?: string
  maxWidth?: number
}

export function AuthLayout({
  children,
  title,
  subtitle,
  eyebrow = 'CampusCode Account',
  maxWidth = 460,
}: AuthLayoutProps) {
  return (
    <div
      className="relative flex min-h-screen flex-col items-center justify-center px-5 py-10 sm:py-14"
      style={{
        backgroundColor: 'var(--cc-background)',
        color: 'var(--cc-foreground)',
        fontFamily: 'var(--font-body)',
      }}
    >
      {/* Subtle ruled engineering guides matching landing page Hero */}
      <div
        aria-hidden="true"
        className="cc-grid-guides pointer-events-none fixed inset-y-0 left-1/2 w-full max-w-[1200px] -translate-x-1/2 border-r border-[var(--cc-border)] opacity-55"
      />

      {/* Brand Header */}
      <div className="relative z-10 mb-7 text-center">
        <BrandLogo size={38} to="/" />
      </div>

      {/* Card */}
      <div
        className="relative z-10 w-full rounded-md border border-[var(--cc-ink)] bg-[var(--cc-card)] p-6 sm:p-8"
        style={{
          maxWidth: `${maxWidth}px`,
          boxShadow: '8px 8px 0 0 var(--cc-border)',
          animation: 'modal-fade-up 0.25s var(--cc-ease-out-quart)',
        }}
      >
        <div className="mb-6 text-center">
          <div className="mb-3 flex justify-center">
            <PageEyebrow>{eyebrow}</PageEyebrow>
          </div>
          <h1
            className="font-cc-display font-semibold tracking-tight text-[var(--cc-foreground)]"
            style={{ fontSize: '1.65rem', lineHeight: 1.15, letterSpacing: '-0.025em', margin: '0 0 8px' }}
          >
            {title}
          </h1>
          <p
            className="text-sm leading-relaxed text-[var(--cc-muted-foreground)]"
            style={{ margin: 0 }}
          >
            {subtitle}
          </p>
        </div>

        {children}
      </div>

      {/* Footer note */}
      <p
        className="relative z-10 mt-7 text-center font-cc-mono text-[11px] text-[var(--cc-muted-foreground)]"
      >
        © {new Date().getFullYear()} CampusCode. All rights reserved.
      </p>
    </div>
  )
}
