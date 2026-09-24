import React from 'react'
import { Link } from 'react-router-dom'

interface AuthLayoutProps {
  children: React.ReactNode
  title: string
  subtitle: string
}

export function AuthLayout({ children, title, subtitle }: AuthLayoutProps) {
  return (
    <div style={{
      minHeight: '100vh',
      background: 'var(--color-bg)',
      color: 'var(--color-text)',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      alignItems: 'center',
      position: 'relative',
      overflow: 'hidden',
      padding: '40px 20px',
    }}>
      {/* Background ambient glow orbs */}
      <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'hidden', zIndex: 0 }}>
        <div style={{
          position: 'absolute', top: '15%', left: '10%',
          width: 450, height: 450, borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(34,211,238,0.08) 0%, transparent 70%)',
          animation: 'orb-drift 14s ease-in-out infinite',
        }} />
        <div style={{
          position: 'absolute', bottom: '15%', right: '10%',
          width: 420, height: 420, borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(167,139,250,0.08) 0%, transparent 70%)',
          animation: 'orb-drift-2 18s ease-in-out infinite',
        }} />
      </div>

      {/* Header Logo */}
      <div style={{ position: 'relative', zIndex: 1, marginBottom: '32px', textAlign: 'center' }}>
        <Link to="/" style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '10px' }}>
          <div style={{
            width: '36px', height: '36px', borderRadius: '8px',
            background: 'linear-gradient(135deg, var(--color-accent), var(--color-accent2))',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 0 16px rgba(34,211,238,0.3)',
          }}>
            <svg width="18" height="18" fill="none" viewBox="0 0 14 14">
              <path d="M2 4l4 3-4 3" stroke="#080c14" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M8 10h4" stroke="#080c14" strokeWidth="2" strokeLinecap="round"/>
            </svg>
          </div>
          <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.4rem', color: '#f8fafc', letterSpacing: '-0.02em' }}>
            Campus<span style={{ color: 'var(--color-accent)' }}>Code</span>
          </span>
        </Link>
      </div>

      {/* Card Container */}
      <div style={{
        position: 'relative', zIndex: 1,
        width: '100%', maxWidth: '440px',
        background: 'var(--color-surface)',
        border: '1px solid var(--color-border)',
        borderRadius: '16px',
        padding: '36px 32px',
        boxShadow: '0 24px 64px rgba(0,0,0,0.6), 0 0 0 1px rgba(34,211,238,0.06)',
      }}>
        <div style={{ textAlign: 'center', marginBottom: '28px' }}>
          <h1 style={{
            fontFamily: 'var(--font-display)', fontSize: '1.6rem', fontWeight: 700,
            color: '#f8fafc', margin: '0 0 8px', letterSpacing: '-0.01em',
          }}>{title}</h1>
          <p style={{
            fontFamily: 'var(--font-body)', fontSize: '0.88rem', color: 'var(--color-muted)',
            lineHeight: 1.6, margin: 0,
          }}>{subtitle}</p>
        </div>

        {children}
      </div>

      {/* Footer copyright note */}
      <div style={{ position: 'relative', zIndex: 1, marginTop: '28px', textAlign: 'center' }}>
        <p style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'rgba(100,116,139,0.5)', margin: 0 }}>
          © {new Date().getFullYear()} CampusCode Inc. All rights reserved.
        </p>
      </div>
    </div>
  )
}
