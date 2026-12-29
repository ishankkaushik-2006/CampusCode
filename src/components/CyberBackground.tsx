import { useEffect, useRef } from 'react'
import '../styles/cyber-background.css'

interface CircuitTrace {
  points: { x: number; y: number }[]
  color: 'cyan' | 'purple' | 'emerald'
  width: number
  length: number
  // Energy pulse
  pulseProgress: number
  pulseSpeed: number
  pulseLength: number
  pulseActive: boolean
  pulseColor: string
}

interface BinaryStream {
  x: number
  y: number
  speed: number
  chars: string[]
  length: number
  opacity: number
  fontSize: number
  color: string
}

export function CyberBackground() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const orbsLayerRef = useRef<HTMLDivElement | null>(null)
  const mouseRef = useRef({
    x: 0,
    y: 0,
    targetX: 0,
    targetY: 0,
    pixelX: -9999,
    pixelY: -9999,
    active: false,
  })

  // ── Mouse Parallax (Direct DOM transforms: 0 React re-renders) ─────────────
  useEffect(() => {
    const isMobile = window.matchMedia('(max-width: 768px)').matches
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (isMobile || prefersReducedMotion) return

    const handleMouseMove = (e: MouseEvent) => {
      const centerX = window.innerWidth / 2
      const centerY = window.innerHeight / 2
      mouseRef.current.targetX = (e.clientX - centerX) / centerX
      mouseRef.current.targetY = (e.clientY - centerY) / centerY
      mouseRef.current.pixelX = e.clientX
      mouseRef.current.pixelY = e.clientY
      mouseRef.current.active = true
    }

    const handleMouseLeave = () => {
      mouseRef.current.targetX = 0
      mouseRef.current.targetY = 0
      mouseRef.current.pixelX = -9999
      mouseRef.current.pixelY = -9999
      mouseRef.current.active = false
    }

    window.addEventListener('mousemove', handleMouseMove, { passive: true })
    document.addEventListener('mouseleave', handleMouseLeave)

    let animId: number
    const updateParallax = () => {
      const m = mouseRef.current
      m.x += (m.targetX - m.x) * 0.04
      m.y += (m.targetY - m.y) * 0.04

      const px = m.x * 20
      const py = m.y * 14

      if (orbsLayerRef.current) {
        orbsLayerRef.current.style.transform = `translate3d(${px * 0.7}px, ${py * 0.7}px, 0)`
      }

      animId = requestAnimationFrame(updateParallax)
    }

    animId = requestAnimationFrame(updateParallax)

    return () => {
      window.removeEventListener('mousemove', handleMouseMove)
      document.removeEventListener('mouseleave', handleMouseLeave)
      cancelAnimationFrame(animId)
    }
  }, [])

  // ── HTML5 Canvas: Circuit Traces, Energy Pulses & Binary Streams ────────────
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    let width = (canvas.width = window.innerWidth)
    let height = (canvas.height = window.innerHeight)
    let dpr = window.devicePixelRatio || 1

    let traces: CircuitTrace[] = []
    let streams: BinaryStream[] = []

    const initScene = () => {
      const isMobile = width < 768
      const isTablet = width < 1024

      // 1. Generate Circuit Traces with 90° & 45° bends (Clean IC trace aesthetics)
      traces = []
      const traceCount = isMobile ? 12 : isTablet ? 22 : 36
      const colors: ('cyan' | 'purple' | 'emerald')[] = ['cyan', 'cyan', 'purple', 'emerald', 'cyan']

      for (let i = 0; i < traceCount; i++) {
        // Distribute traces across margins and backdrop
        const startX = Math.random() * width
        const startY = Math.random() * height
        const color = colors[i % colors.length]

        const points: { x: number; y: number }[] = [{ x: startX, y: startY }]
        let curX = startX
        let curY = startY

        // Build 2 to 4 segments with 90° and 45° angles
        const segments = Math.floor(Math.random() * 3) + 2
        let totalLen = 0

        for (let s = 0; s < segments; s++) {
          const dir = Math.random()
          let nextX = curX
          let nextY = curY
          const dist = Math.random() * 140 + 60

          if (dir < 0.35) {
            // Horizontal
            nextX += (Math.random() > 0.5 ? 1 : -1) * dist
          } else if (dir < 0.7) {
            // Vertical
            nextY += (Math.random() > 0.5 ? 1 : -1) * dist
          } else {
            // 45 degree chamfer
            const diag = dist * 0.707
            const sx = Math.random() > 0.5 ? 1 : -1
            const sy = Math.random() > 0.5 ? 1 : -1
            nextX += sx * diag
            nextY += sy * diag
          }

          // Keep within reasonable bounds
          nextX = Math.max(10, Math.min(width - 10, nextX))
          nextY = Math.max(10, Math.min(height - 10, nextY))

          const segLen = Math.hypot(nextX - curX, nextY - curY)
          totalLen += segLen

          points.push({ x: nextX, y: nextY })
          curX = nextX
          curY = nextY
        }

        const pulseColor = color === 'cyan' ? '#00e5ff' : color === 'purple' ? '#a78bfa' : '#10b981'

        traces.push({
          points,
          color,
          width: Math.random() * 0.8 + 0.8,
          length: totalLen,
          pulseProgress: Math.random(),
          pulseSpeed: (Math.random() * 0.003 + 0.002) * (prefersReducedMotion ? 0 : 1),
          pulseLength: Math.random() * 40 + 30,
          pulseActive: true,
          pulseColor,
        })
      }

      // 2. Generate Floating Binary Streams in peripheral gutters
      streams = []
      const streamColumns = isMobile ? [0.06, 0.94] : [0.04, 0.08, 0.14, 0.86, 0.92, 0.96]
      const binChars = ['0', '1', '0', '1', 'x', '7', 'F', 'A', '1', '0', 'C', '9']

      for (const colRel of streamColumns) {
        const charCount = Math.floor(Math.random() * 12) + 10
        const chars: string[] = []
        for (let c = 0; c < charCount; c++) {
          chars.push(binChars[Math.floor(Math.random() * binChars.length)])
        }

        streams.push({
          x: colRel * width,
          y: Math.random() * height,
          speed: (Math.random() * 0.4 + 0.25) * (prefersReducedMotion ? 0 : 1),
          chars,
          length: charCount,
          opacity: Math.random() * 0.06 + 0.05,
          fontSize: isMobile ? 10 : 11,
          color: Math.random() > 0.4 ? 'rgba(0, 229, 255, ' : 'rgba(167, 139, 250, ',
        })
      }
    }

    const resize = () => {
      if (!canvas) return
      width = window.innerWidth
      height = window.innerHeight
      dpr = window.devicePixelRatio || 1
      canvas.width = width * dpr
      canvas.height = height * dpr
      ctx.scale(dpr, dpr)
      initScene()
    }

    resize()
    window.addEventListener('resize', resize, { passive: true })

    // Helper: interpolate point along polyline
    const getPointAlongPath = (points: { x: number; y: number }[], progress: number) => {
      if (points.length < 2) return points[0] || { x: 0, y: 0 }

      let totalDist = 0
      const dists: number[] = []
      for (let i = 0; i < points.length - 1; i++) {
        const d = Math.hypot(points[i + 1].x - points[i].x, points[i + 1].y - points[i].y)
        dists.push(d)
        totalDist += d
      }

      const targetDist = progress * totalDist
      let accumulated = 0

      for (let i = 0; i < dists.length; i++) {
        if (accumulated + dists[i] >= targetDist) {
          const segProgress = (targetDist - accumulated) / (dists[i] || 1)
          return {
            x: points[i].x + (points[i + 1].x - points[i].x) * segProgress,
            y: points[i].y + (points[i + 1].y - points[i].y) * segProgress,
          }
        }
        accumulated += dists[i]
      }

      return points[points.length - 1]
    }

    let animId: number
    let frameCount = 0

    const render = () => {
      ctx.clearRect(0, 0, width, height)
      frameCount++

      const mx = mouseRef.current.pixelX
      const my = mouseRef.current.pixelY
      const mouseActive = mouseRef.current.active && !prefersReducedMotion

      // ── Draw Binary Streams ───────────────────────────────────────────────
      ctx.font = '11px "JetBrains Mono", ui-monospace, SFMono-Regular, monospace'
      ctx.textAlign = 'center'

      for (const st of streams) {
        if (!prefersReducedMotion) {
          st.y += st.speed
          if (st.y - st.length * 16 > height) {
            st.y = -20
          }
        }

        // Periodically mutate a random character
        if (frameCount % 45 === 0 && Math.random() < 0.3) {
          const idx = Math.floor(Math.random() * st.chars.length)
          st.chars[idx] = Math.random() > 0.5 ? '1' : '0'
        }

        for (let i = 0; i < st.length; i++) {
          const charY = st.y - i * 16
          if (charY < -10 || charY > height + 10) continue

          // Fade top and bottom of column
          const fade = i === 0 ? 1 : (1 - i / st.length)
          const charAlpha = st.opacity * fade

          ctx.fillStyle = `${st.color}${charAlpha})`
          ctx.fillText(st.chars[i], st.x, charY)
        }
      }

      // ── Draw Circuit Traces & Micro-Vias ──────────────────────────────────
      for (const t of traces) {
        if (t.points.length < 2) continue

        // Check proximity of trace to mouse for interactive illumination
        let mouseProximity = 0
        if (mouseActive) {
          for (const pt of t.points) {
            const dist = Math.hypot(pt.x - mx, pt.y - my)
            if (dist < 180) {
              mouseProximity = Math.max(mouseProximity, 1 - dist / 180)
            }
          }
        }

        // Trace line path
        ctx.beginPath()
        ctx.moveTo(t.points[0].x, t.points[0].y)
        for (let i = 1; i < t.points.length; i++) {
          ctx.lineTo(t.points[i].x, t.points[i].y)
        }

        const baseAlpha = 0.08 + mouseProximity * 0.28
        if (t.color === 'cyan') {
          ctx.strokeStyle = `rgba(0, 229, 255, ${baseAlpha})`
        } else if (t.color === 'purple') {
          ctx.strokeStyle = `rgba(167, 139, 250, ${baseAlpha})`
        } else {
          ctx.strokeStyle = `rgba(16, 185, 129, ${baseAlpha})`
        }

        ctx.lineWidth = t.width + mouseProximity * 0.6
        ctx.lineCap = 'round'
        ctx.lineJoin = 'round'
        ctx.stroke()

        // Solder micro-via at endpoints
        for (let i = 0; i < t.points.length; i++) {
          if (i === 0 || i === t.points.length - 1) {
            const pt = t.points[i]
            ctx.beginPath()
            ctx.arc(pt.x, pt.y, 2.2 + mouseProximity, 0, Math.PI * 2)

            if (t.color === 'cyan') {
              ctx.fillStyle = `rgba(0, 229, 255, ${baseAlpha * 1.8})`
            } else if (t.color === 'purple') {
              ctx.fillStyle = `rgba(167, 139, 250, ${baseAlpha * 1.8})`
            } else {
              ctx.fillStyle = `rgba(16, 185, 129, ${baseAlpha * 1.8})`
            }
            ctx.fill()

            // Micro hole center
            ctx.beginPath()
            ctx.arc(pt.x, pt.y, 0.9, 0, Math.PI * 2)
            ctx.fillStyle = '#060911'
            ctx.fill()
          }
        }

        // ── Energy Pulse traveling along trace ──────────────────────────────
        if (!prefersReducedMotion && t.pulseActive) {
          t.pulseProgress += t.pulseSpeed
          if (t.pulseProgress > 1) {
            t.pulseProgress = 0
          }

          const headPt = getPointAlongPath(t.points, t.pulseProgress)
          const tailProgress = Math.max(0, t.pulseProgress - 0.08)
          const tailPt = getPointAlongPath(t.points, tailProgress)

          // Glowing energy head
          ctx.beginPath()
          ctx.arc(headPt.x, headPt.y, 2.4, 0, Math.PI * 2)
          ctx.fillStyle = t.pulseColor
          ctx.shadowColor = t.pulseColor
          ctx.shadowBlur = 8
          ctx.fill()

          // Energy tail beam
          ctx.beginPath()
          ctx.moveTo(headPt.x, headPt.y)
          ctx.lineTo(tailPt.x, tailPt.y)
          ctx.strokeStyle = t.pulseColor
          ctx.lineWidth = 1.6
          ctx.stroke()
          ctx.shadowBlur = 0
        }
      }

      // Interactive mouse cursor spotlight glow
      if (mouseActive) {
        const spotGrad = ctx.createRadialGradient(mx, my, 0, mx, my, 140)
        spotGrad.addColorStop(0, 'rgba(0, 229, 255, 0.08)')
        spotGrad.addColorStop(0.5, 'rgba(139, 92, 246, 0.03)')
        spotGrad.addColorStop(1, 'transparent')
        ctx.fillStyle = spotGrad
        ctx.beginPath()
        ctx.arc(mx, my, 140, 0, Math.PI * 2)
        ctx.fill()
      }

      if (!prefersReducedMotion) {
        animId = requestAnimationFrame(render)
      }
    }

    // Handle tab visibility to pause animation loop when backgrounded
    const handleVisibilityChange = () => {
      cancelAnimationFrame(animId)
      if (!document.hidden && !prefersReducedMotion) {
        animId = requestAnimationFrame(render)
      }
    }

    document.addEventListener('visibilitychange', handleVisibilityChange)

    render()

    return () => {
      cancelAnimationFrame(animId)
      window.removeEventListener('resize', resize)
      document.removeEventListener('visibilitychange', handleVisibilityChange)
    }
  }, [])

  return (
    <div className="cyber-bg-container tech-universe-theme" aria-hidden="true">
      {/* ── 1. Moving Aurora Mesh Glow Orbs ── */}
      <div ref={orbsLayerRef} className="cyber-orbs-layer">
        <div className="cyber-orb cyber-orb-cyan" />
        <div className="cyber-orb cyber-orb-purple" />
        <div className="cyber-orb cyber-orb-emerald" />
        <div className="cyber-orb cyber-orb-center" />
      </div>

      {/* ── 2. Sleek High-Density Dot Matrix ── */}
      <div className="tech-dot-matrix" />

      {/* ── 3. Light Ray Beam Slices (GitHub Universe / Stage Lighting) ── */}
      <div className="tech-light-beams">
        <div className="tech-beam tech-beam-left" />
        <div className="tech-beam tech-beam-right" />
      </div>

      {/* ── 4. Interactive Circuit Traces & Binary Streams (Canvas) ── */}
      <canvas ref={canvasRef} className="cyber-canvas" />

      {/* ── 5. Futuristic Scanline Sweep ── */}
      <div className="cyber-scanline" />

      {/* ── 6. Deep Space Contrast Vignette ── */}
      <div className="cyber-vignette" />
    </div>
  )
}
