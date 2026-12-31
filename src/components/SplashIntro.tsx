import { useState, useEffect, useRef } from 'react'
import '../styles/splash-intro.css'
import { CampusCodeMark } from './CampusCodeLogo'

interface SplashIntroProps {
  onComplete?: () => void
  forcePlay?: boolean
  /** Total intro display duration in milliseconds (default: 2500ms) */
  duration?: number
}

interface Particle {
  x: number
  y: number
  targetX: number
  targetY: number
  vx: number
  vy: number
  radius: number
  color: string
  alpha: number
  life: number
  maxLife: number
}

const STORAGE_KEY = 'campuscode_intro_seen'

export function SplashIntro({ onComplete, forcePlay = false, duration = 3500 }: SplashIntroProps) {
  // Check if intro should run
  const shouldRun = () => {
    if (typeof window === 'undefined') return false
    const urlParams = new URLSearchParams(window.location.search)
    const queryOverride = urlParams.get('intro') === 'true' || urlParams.get('replay') === 'true' || urlParams.get('splash') === 'true'
    if (forcePlay || queryOverride) return true
    return window.sessionStorage.getItem(STORAGE_KEY) !== 'true'
  }

  const [isVisible, setIsVisible] = useState<boolean>(() => shouldRun())
  const [isFading, setIsFading] = useState<boolean>(false)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const animFrameRef = useRef<number | null>(null)
  const timersRef = useRef<number[]>([])

  // Expose global developer helper in window
  useEffect(() => {
    if (typeof window !== 'undefined') {
      ;(window as any).replayCampusCodeIntro = () => {
        window.sessionStorage.removeItem(STORAGE_KEY)
        window.location.search = '?intro=true'
      }
    }
  }, [])

  const handleFinish = () => {
    if (typeof window !== 'undefined') {
      window.sessionStorage.setItem(STORAGE_KEY, 'true')
      document.body.style.overflow = ''
    }
    setIsFading(true)
    const exitTimer = window.setTimeout(() => {
      setIsVisible(false)
      if (onComplete) onComplete()
    }, 450)
    timersRef.current.push(exitTimer)
  }

  // ── Main Sequence & Timers ─────────────────────────────────────────────────
  useEffect(() => {
    if (!isVisible) return

    // Lock page scrolling while intro is active
    document.body.style.overflow = 'hidden'
    window.sessionStorage.setItem(STORAGE_KEY, 'true')

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (prefersReducedMotion) {
      // Brief, simplified transition for reduced-motion preference
      const fadeTimer = window.setTimeout(() => {
        setIsFading(true)
      }, 750)
      const completeTimer = window.setTimeout(() => {
        setIsVisible(false)
        document.body.style.overflow = ''
        if (onComplete) onComplete()
      }, 1050)
      timersRef.current.push(fadeTimer, completeTimer)
      return () => {
        timersRef.current.forEach(clearTimeout)
        document.body.style.overflow = ''
      }
    }

    // Sequence:
    // 0.0 - 0.5s: Dark screen, converging particles
    // 0.5 - 1.2s: Energy ring draws around logo, logo pop-in
    // 1.2 - 1.8s: Wordmark & tagline reveal
    // 1.8 - (duration - 450ms): Glow settles, showcases brand
    // (duration - 450ms) - duration: Smooth fade-out transition
    const fadeDuration = 450
    const holdDuration = Math.max(1800, duration - fadeDuration)

    const fadeOutTimer = window.setTimeout(() => {
      setIsFading(true)
    }, holdDuration)

    const endTimer = window.setTimeout(() => {
      setIsVisible(false)
      document.body.style.overflow = ''
      if (onComplete) onComplete()
    }, duration)

    timersRef.current.push(fadeOutTimer, endTimer)

    // Keyboard shortcut (Escape to skip)
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleFinish()
      }
    }
    window.addEventListener('keydown', handleKeyDown)

    return () => {
      timersRef.current.forEach(clearTimeout)
      window.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = ''
    }
  }, [isVisible, duration])

  // ── Canvas: Converging Energy Particles ─────────────────────────────────────
  useEffect(() => {
    if (!isVisible) return
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReducedMotion) return

    let width = (canvas.width = window.innerWidth)
    let height = (canvas.height = window.innerHeight)
    const dpr = window.devicePixelRatio || 1
    canvas.width = width * dpr
    canvas.height = height * dpr
    ctx.scale(dpr, dpr)

    const centerX = width / 2
    const centerY = height / 2 - 30

    // Spawn 42 particles scattered outside the center
    const particleColors = ['#a855f7', '#8b5cf6', '#6366f1', '#3b82f6', '#38bdf8']
    const particles: Particle[] = []

    for (let i = 0; i < 42; i++) {
      const angle = Math.random() * Math.PI * 2
      const distance = Math.random() * (Math.min(width, height) * 0.45) + 80
      particles.push({
        x: centerX + Math.cos(angle) * distance,
        y: centerY + Math.sin(angle) * distance,
        targetX: centerX,
        targetY: centerY,
        vx: 0,
        vy: 0,
        radius: Math.random() * 1.6 + 0.9,
        color: particleColors[Math.floor(Math.random() * particleColors.length)],
        alpha: Math.random() * 0.4 + 0.5,
        life: 0,
        maxLife: Math.floor(Math.random() * 20) + 40,
      })
    }

    let startTime = performance.now()
    const maxAnimationSeconds = duration / 1000

    const render = (time: number) => {
      const elapsed = (time - startTime) / 1000
      ctx.clearRect(0, 0, width, height)

      // Only draw converging particles during the first 1.4 seconds
      if (elapsed < 1.4) {
        for (const p of particles) {
          const dx = p.targetX - p.x
          const dy = p.targetY - p.y
          const dist = Math.hypot(dx, dy)

          if (dist > 10) {
            // Accelerate smoothly toward center
            const force = 0.055
            p.vx += (dx / dist) * force * 1.5
            p.vy += (dy / dist) * force * 1.5
            p.x += p.vx
            p.y += p.vy
          } else {
            // Subtle orbiting flutter once converged
            p.alpha *= 0.94
          }

          if (p.alpha > 0.05) {
            ctx.beginPath()
            ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2)
            ctx.fillStyle = p.color
            ctx.shadowColor = p.color
            ctx.shadowBlur = 8
            ctx.globalAlpha = p.alpha
            ctx.fill()
            ctx.shadowBlur = 0
            ctx.globalAlpha = 1
          }
        }
      }

      if (elapsed < maxAnimationSeconds) {
        animFrameRef.current = requestAnimationFrame(render)
      }
    }

    animFrameRef.current = requestAnimationFrame(render)

    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current)
    }
  }, [isVisible, duration])

  if (!isVisible) return null

  return (
    <div
      className={`splash-overlay ${isFading ? 'splash-fading' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label="CampusCode Introduction"
    >
      {/* ── Skip Button ── */}
      <button
        type="button"
        className="splash-skip-btn"
        onClick={handleFinish}
        title="Skip intro (Esc)"
        aria-label="Skip animation"
      >
        Skip intro ✕
      </button>

      {/* ── 1. Digital Grid & Ambient Glow Core ── */}
      <div className="splash-grid-bg" />
      <div className="splash-glow-core" />

      {/* ── 2. Converging Energy Particles Canvas ── */}
      <canvas ref={canvasRef} className="splash-canvas" />

      {/* ── 3. Central Brand Composition ── */}
      <div className="splash-content">
        {/* Circular Energy Ring + Logo Mark */}
        <div className="splash-ring-wrapper">
          {/* Secondary Orbit Ring */}
          <div className="splash-outer-orbit" />

          {/* Energy Ring Drawing SVG */}
          <svg className="splash-svg-ring" viewBox="0 0 136 136">
            <defs>
              <linearGradient id="splashRingGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#a855f7" />
                <stop offset="50%" stopColor="#6366f1" />
                <stop offset="100%" stopColor="#38bdf8" />
              </linearGradient>
            </defs>
            <circle
              className="splash-ring-track"
              cx="68"
              cy="68"
              r="64"
              fill="none"
              strokeWidth="2"
            />
            <circle
              className="splash-ring-progress"
              cx="68"
              cy="68"
              r="64"
              fill="none"
              stroke="url(#splashRingGradient)"
              strokeWidth="2.5"
            />
          </svg>

          {/* Shockwave Burst Ring */}
          <div className="splash-pulse-ring" />

          {/* CampusCode Logo Mark */}
          <div className="splash-logo-mark">
            <CampusCodeMark
              inverted
              glow
              className="splash-logo-img"
              title="CampusCode Logo"
            />
          </div>
        </div>

        {/* Brand Wordmark & Tagline Reveal */}
        <div className="splash-text-group">
          <div className="splash-wordmark">
            <span>Campus</span>
            <span className="splash-wordmark-accent">Code</span>
            <span className="splash-bolt">⚡</span>
          </div>
          <div className="splash-tagline">Code. Learn. Compete.</div>
        </div>
      </div>
    </div>
  )
}
