import { useState, useEffect, useRef, useCallback } from 'react'

// ── Animation hooks ────────────────────────────────────────────────────────────

function useReveal(delay = 0) {
  const ref = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const obs = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setTimeout(() => setVisible(true), delay) } },
      { threshold: 0.12 }
    )
    obs.observe(el)
    return () => obs.disconnect()
  }, [delay])
  return { ref, visible }
}

function useCountUp(target: number, active: boolean, duration = 1400) {
  const [val, setVal] = useState(0)
  useEffect(() => {
    if (!active) return
    let start: number | null = null
    const step = (ts: number) => {
      if (!start) start = ts
      const p = Math.min((ts - start) / duration, 1)
      const ease = 1 - Math.pow(1 - p, 3)
      setVal(Math.floor(ease * target))
      if (p < 1) requestAnimationFrame(step)
    }
    requestAnimationFrame(step)
  }, [active, target, duration])
  return val
}

// ── Shared primitives ──────────────────────────────────────────────────────────

function Badge({ children }: { children: React.ReactNode }) {
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: '6px',
      fontFamily: 'var(--font-mono)', fontSize: '11px', fontWeight: 500,
      letterSpacing: '0.08em', textTransform: 'uppercase',
      color: 'var(--color-accent)', border: '1px solid rgba(34,211,238,0.25)',
      background: 'rgba(34,211,238,0.06)', borderRadius: '4px',
      padding: '4px 10px',
    }}>{children}</span>
  )
}

function SectionHeading({ eyebrow, title, sub }: { eyebrow: string; title: React.ReactNode; sub?: string }) {
  const { ref, visible } = useReveal()
  return (
    <div ref={ref} className={`reveal${visible ? ' visible' : ''}`} style={{ textAlign: 'center', marginBottom: '56px' }}>
      <Badge>{eyebrow}</Badge>
      <h2 style={{
        fontFamily: 'var(--font-display)', fontSize: 'clamp(1.8rem, 3vw, 2.6rem)',
        fontWeight: 800, color: '#f8fafc', margin: '16px 0 0', lineHeight: 1.15,
      }}>{title}</h2>
      {sub && <p style={{
        fontFamily: 'var(--font-body)', fontSize: '1rem', color: 'var(--color-muted)',
        marginTop: '12px', maxWidth: '520px', marginInline: 'auto', lineHeight: 1.65,
      }}>{sub}</p>}
    </div>
  )
}

function BtnPrimary({ children, onClick }: { children: React.ReactNode; onClick?: () => void }) {
  const [hov, setHov] = useState(false)
  return (
    <button onClick={onClick}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: '0.9rem',
        letterSpacing: '0.01em', color: '#080c14', background: 'var(--color-accent)',
        border: 'none', borderRadius: '6px', padding: '12px 24px', cursor: 'pointer',
        transition: 'opacity 0.15s, transform 0.15s, box-shadow 0.15s',
        opacity: hov ? 0.88 : 1,
        transform: hov ? 'translateY(-1px)' : 'none',
        boxShadow: hov ? '0 8px 24px rgba(34,211,238,0.3)' : 'none',
      }}
    >{children}</button>
  )
}

function BtnGhost({ children, onClick }: { children: React.ReactNode; onClick?: () => void }) {
  const [hov, setHov] = useState(false)
  return (
    <button onClick={onClick}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: '0.9rem',
        letterSpacing: '0.01em', color: hov ? 'var(--color-accent)' : 'var(--color-text)',
        background: 'transparent',
        border: `1px solid ${hov ? 'rgba(34,211,238,0.45)' : 'rgba(255,255,255,0.14)'}`,
        borderRadius: '6px', padding: '12px 24px', cursor: 'pointer',
        transition: 'border-color 0.15s, color 0.15s, transform 0.15s',
        transform: hov ? 'translateY(-1px)' : 'none',
      }}
    >{children}</button>
  )
}

// ── Navbar ────────────────────────────────────────────────────────────────────

function Navbar() {
  const links = ['Home', 'Problems', 'Contests', 'Leaderboard']
  return (
    <nav className="nav-animate" style={{
      position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100,
      backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)',
      borderBottom: '1px solid var(--color-border)',
      background: 'rgba(8,12,20,0.82)',
    }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 24px', height: '60px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <a href="#" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{
            width: '28px', height: '28px', borderRadius: '6px',
            background: 'linear-gradient(135deg, var(--color-accent), var(--color-accent2))',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <svg width="14" height="14" fill="none" viewBox="0 0 14 14">
              <path d="M2 4l4 3-4 3" stroke="#080c14" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M8 10h4" stroke="#080c14" strokeWidth="1.8" strokeLinecap="round"/>
            </svg>
          </div>
          <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1rem', color: '#f8fafc', letterSpacing: '-0.01em' }}>
            Campus<span style={{ color: 'var(--color-accent)' }}>Code</span>
          </span>
        </a>
        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
          {links.map(l => (
            <NavLink key={l}>{l}</NavLink>
          ))}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <NavLink>Login</NavLink>
          <GetStartedBtn />
        </div>
      </div>
    </nav>
  )
}

function NavLink({ children }: { children: React.ReactNode }) {
  const [hov, setHov] = useState(false)
  return (
    <a href="#"
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        fontFamily: 'var(--font-body)', fontSize: '0.875rem', fontWeight: 500,
        color: hov ? '#f8fafc' : 'var(--color-muted)', textDecoration: 'none',
        padding: '6px 12px', borderRadius: '5px',
        transition: 'color 0.15s',
      }}
    >{children}</a>
  )
}

function GetStartedBtn() {
  const [hov, setHov] = useState(false)
  return (
    <button
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: '0.85rem',
        color: '#080c14', background: 'var(--color-accent)',
        border: 'none', borderRadius: '5px', padding: '8px 18px', cursor: 'pointer',
        transition: 'box-shadow 0.15s, transform 0.15s',
        boxShadow: hov ? '0 4px 16px rgba(34,211,238,0.35)' : 'none',
        transform: hov ? 'translateY(-1px)' : 'none',
      }}
    >Get Started</button>
  )
}

// ── Hero ──────────────────────────────────────────────────────────────────────

function CodeToken({ children, color }: { children: React.ReactNode; color: string }) {
  return <span style={{ color }}>{children}</span>
}

function HeroCodePanel() {
  return (
    <div className="panel-float" style={{
      background: 'var(--color-surface)',
      border: '1px solid var(--color-border)',
      borderRadius: '10px', overflow: 'hidden',
      boxShadow: '0 24px 64px rgba(0,0,0,0.5), 0 0 0 1px rgba(34,211,238,0.06)',
    }}>
      <div style={{
        display: 'flex', alignItems: 'center', gap: '8px',
        padding: '12px 16px', borderBottom: '1px solid var(--color-border)',
        background: 'rgba(255,255,255,0.02)',
      }}>
        <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#ef4444', opacity: 0.7 }} />
        <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#f59e0b', opacity: 0.7 }} />
        <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#22c55e', opacity: 0.7 }} />
        <span style={{ marginLeft: '8px', fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--color-muted)' }}>two-sum.js</span>
        <span style={{ marginLeft: 'auto', fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'rgba(74,222,128,0.8)', background: 'rgba(74,222,128,0.08)', padding: '2px 8px', borderRadius: '3px', border: '1px solid rgba(74,222,128,0.15)' }}>● Easy</span>
      </div>
      <div style={{ padding: '20px 24px', fontFamily: 'var(--font-mono)', fontSize: '13px', lineHeight: '1.7' }}>
        <div><CodeToken color="#a78bfa">function </CodeToken><CodeToken color="#22d3ee">twoSum</CodeToken><CodeToken color="#e2e8f0">(nums, target) {'{'}</CodeToken></div>
        <div style={{ paddingLeft: '16px' }}><CodeToken color="#a78bfa">const </CodeToken><CodeToken color="#22d3ee">map </CodeToken><CodeToken color="#e2e8f0">= </CodeToken><CodeToken color="#a78bfa">new </CodeToken><CodeToken color="#22d3ee">Map</CodeToken><CodeToken color="#e2e8f0">();</CodeToken></div>
        <div style={{ paddingLeft: '16px' }}><CodeToken color="#a78bfa">for </CodeToken><CodeToken color="#e2e8f0">(</CodeToken><CodeToken color="#a78bfa">let </CodeToken><CodeToken color="#22d3ee">i </CodeToken><CodeToken color="#e2e8f0">= 0; i {'<'} nums.length; i++) {'{'}</CodeToken></div>
        <div style={{ paddingLeft: '32px' }}><CodeToken color="#a78bfa">const </CodeToken><CodeToken color="#22d3ee">comp </CodeToken><CodeToken color="#e2e8f0">= target - nums[i];</CodeToken></div>
        <div style={{ paddingLeft: '32px' }}><CodeToken color="#a78bfa">if </CodeToken><CodeToken color="#e2e8f0">(map.</CodeToken><CodeToken color="#22d3ee">has</CodeToken><CodeToken color="#e2e8f0">(comp)) {'{'}</CodeToken></div>
        <div style={{ paddingLeft: '48px' }}><CodeToken color="#a78bfa">return </CodeToken><CodeToken color="#e2e8f0">[map.</CodeToken><CodeToken color="#22d3ee">get</CodeToken><CodeToken color="#e2e8f0">(comp), i];</CodeToken></div>
        <div style={{ paddingLeft: '32px' }}><CodeToken color="#e2e8f0">{'}'}</CodeToken></div>
        <div style={{ paddingLeft: '32px' }}><CodeToken color="#e2e8f0">map.</CodeToken><CodeToken color="#22d3ee">set</CodeToken><CodeToken color="#e2e8f0">(nums[i], i);</CodeToken></div>
        <div style={{ paddingLeft: '16px' }}><CodeToken color="#e2e8f0">{'}'}</CodeToken></div>
        <div style={{ paddingLeft: '16px' }}><CodeToken color="#a78bfa">return </CodeToken><CodeToken color="#e2e8f0">[];</CodeToken></div>
        <div><CodeToken color="#e2e8f0">{'}'}</CodeToken></div>
        <div style={{ marginTop: '8px', color: 'var(--color-muted)' }}>{'// '}Output: [0, 1]</div>
      </div>
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '10px 16px', borderTop: '1px solid var(--color-border)',
        background: 'rgba(74,222,128,0.04)',
      }}>
        <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--color-green)' }}>✓ Accepted — 100% test cases passed</span>
        <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--color-muted)' }}>Runtime: 72ms · Memory: 41.2MB</span>
      </div>
    </div>
  )
}

function Hero() {
  return (
    <section style={{ position: 'relative', overflow: 'hidden' }}>
      {/* Ambient orbs */}
      <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'hidden' }}>
        <div style={{
          position: 'absolute', top: '10%', left: '5%',
          width: 520, height: 520, borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(34,211,238,0.07) 0%, transparent 70%)',
          animation: 'orb-drift 14s ease-in-out infinite',
        }} />
        <div style={{
          position: 'absolute', top: '30%', right: '0%',
          width: 480, height: 480, borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(167,139,250,0.07) 0%, transparent 70%)',
          animation: 'orb-drift-2 18s ease-in-out infinite',
        }} />
        <div style={{
          position: 'absolute', bottom: '-10%', left: '35%',
          width: 360, height: 360, borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(34,211,238,0.04) 0%, transparent 70%)',
          animation: 'orb-drift 22s ease-in-out infinite reverse',
        }} />
      </div>
      <div style={{
        maxWidth: '1200px', margin: '0 auto', padding: '120px 24px 100px',
        display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '64px', alignItems: 'center',
        position: 'relative',
      }}>
        <div className="hero-left">
          <div style={{ marginBottom: '20px' }}>
            <Badge>✦ For College Students</Badge>
          </div>
          <h1 style={{
            fontFamily: 'var(--font-display)', fontWeight: 800, lineHeight: 1.1,
            fontSize: 'clamp(2.4rem, 4vw, 3.4rem)', color: '#f8fafc', margin: '0 0 20px',
            letterSpacing: '-0.02em',
          }}>
            Master DSA &{' '}
            <span style={{
              background: 'linear-gradient(90deg, var(--color-accent), var(--color-accent2))',
              WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
            }}>Land Your Dream Job</span>
          </h1>
          <p style={{
            fontFamily: 'var(--font-body)', fontSize: '1.05rem', color: 'var(--color-muted)',
            lineHeight: 1.7, margin: '0 0 36px', maxWidth: '460px',
          }}>
            Practice 1,200+ curated problems, compete in live contests, and get AI-powered code feedback — all tailored for CS undergrads.
          </p>
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            <BtnPrimary>Start Coding →</BtnPrimary>
            <BtnGhost>Explore Problems</BtnGhost>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '24px', marginTop: '40px' }}>
            <div style={{ display: 'flex' }}>
              {['#22d3ee', '#a78bfa', '#4ade80', '#fb923c', '#f472b6'].map((c, i) => (
                <div key={i} style={{
                  width: 28, height: 28, borderRadius: '50%', background: c,
                  border: '2px solid var(--color-bg)', marginLeft: i > 0 ? '-8px' : '0',
                  opacity: 0.85,
                }} />
              ))}
            </div>
            <div>
              <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '0.9rem', color: '#f8fafc' }}>42,000+ students</div>
              <div style={{ fontFamily: 'var(--font-body)', fontSize: '0.78rem', color: 'var(--color-muted)' }}>already coding on CampusCode</div>
            </div>
          </div>
        </div>
        <div className="hero-right">
          <HeroCodePanel />
        </div>
      </div>
    </section>
  )
}

// ── Features ──────────────────────────────────────────────────────────────────

const FEATURES = [
  {
    icon: <svg width="20" height="20" fill="none" viewBox="0 0 20 20"><rect x="2" y="4" width="16" height="12" rx="2" stroke="#22d3ee" strokeWidth="1.5"/><path d="M6 8l3 2.5L6 13" stroke="#22d3ee" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/><path d="M11 13h3" stroke="#22d3ee" strokeWidth="1.5" strokeLinecap="round"/></svg>,
    title: 'Coding Problems',
    desc: '1,200+ problems across Arrays, Trees, DP, Graphs, and more — tagged by difficulty and company.',
    accent: '#22d3ee',
  },
  {
    icon: <svg width="20" height="20" fill="none" viewBox="0 0 20 20"><circle cx="10" cy="10" r="7" stroke="#4ade80" strokeWidth="1.5"/><path d="M7 10l2 2 4-4" stroke="#4ade80" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>,
    title: 'Instant Evaluation',
    desc: 'Submit code in 10+ languages and get results in under a second with full test case visibility.',
    accent: '#4ade80',
  },
  {
    icon: <svg width="20" height="20" fill="none" viewBox="0 0 20 20"><path d="M4 16V10M8 16V6M12 16v-4M16 16V8" stroke="#a78bfa" strokeWidth="1.5" strokeLinecap="round"/></svg>,
    title: 'Progress Tracking',
    desc: 'Visual streak calendar, topic heatmaps, and performance curves that show your growth over time.',
    accent: '#a78bfa',
  },
  {
    icon: <svg width="20" height="20" fill="none" viewBox="0 0 20 20"><path d="M3 15l4-4 3 3 4-5 3 3" stroke="#fb923c" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/><circle cx="16" cy="5" r="2" fill="#fb923c" opacity="0.8"/></svg>,
    title: 'Contests & Leaderboards',
    desc: 'Weekly ranked contests, college-level leagues, and a global leaderboard to benchmark your skills.',
    accent: '#fb923c',
  },
  {
    icon: <svg width="20" height="20" fill="none" viewBox="0 0 20 20"><path d="M10 3C6.13 3 3 6.13 3 10s3.13 7 7 7 7-3.13 7-7" stroke="#f472b6" strokeWidth="1.5" strokeLinecap="round"/><path d="M14 3l1.5 1.5L14 6M15.5 4.5H11" stroke="#f472b6" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/><path d="M8 9.5h4M8 12h2.5" stroke="#f472b6" strokeWidth="1.2" strokeLinecap="round"/></svg>,
    title: 'AI Coding Assistant',
    desc: "Stuck? Get contextual hints, step-by-step explanations, and complexity analysis from our AI tutor.",
    accent: '#f472b6',
  },
]

function FeatureCard({ feature, delay }: { feature: typeof FEATURES[0]; delay: number }) {
  const [hover, setHover] = useState(false)
  const { ref, visible } = useReveal(delay)
  return (
    <div
      ref={ref}
      className={`reveal${visible ? ' visible' : ''}`}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        background: hover ? 'var(--color-surface2)' : 'var(--color-surface)',
        border: `1px solid ${hover ? feature.accent + '30' : 'var(--color-border)'}`,
        borderRadius: '10px', padding: '28px',
        transition: 'all 0.25s cubic-bezier(0.22,1,0.36,1)',
        transform: hover ? 'translateY(-4px)' : 'none',
        boxShadow: hover ? `0 12px 32px ${feature.accent}14` : 'none',
        cursor: 'default',
      }}
    >
      <div style={{
        width: 40, height: 40, borderRadius: '8px', display: 'flex', alignItems: 'center',
        justifyContent: 'center', background: feature.accent + '12',
        border: `1px solid ${feature.accent}22`, marginBottom: '18px',
        transition: 'transform 0.2s',
        transform: hover ? 'scale(1.1)' : 'scale(1)',
      }}>{feature.icon}</div>
      <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1rem', color: '#f8fafc', margin: '0 0 8px' }}>{feature.title}</h3>
      <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.875rem', color: 'var(--color-muted)', lineHeight: 1.65, margin: 0 }}>{feature.desc}</p>
    </div>
  )
}

function Features() {
  return (
    <section style={{ background: 'var(--color-surface)', borderTop: '1px solid var(--color-border)', borderBottom: '1px solid var(--color-border)', padding: '96px 24px' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        <SectionHeading eyebrow="Platform Features" title="Everything you need to level up" sub="A complete toolkit built for students who are serious about their coding careers." />
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
          {FEATURES.map((f, i) => <FeatureCard key={f.title} feature={f} delay={i * 80} />)}
        </div>
      </div>
    </section>
  )
}

// ── How It Works ──────────────────────────────────────────────────────────────

const STEPS = [
  { num: '01', title: 'Choose a Problem', desc: 'Browse by topic, difficulty, or company tag. Filter by what you need to practice today.' },
  { num: '02', title: 'Write Your Code', desc: 'Use our in-browser editor with syntax highlighting, autocomplete, and language switching.' },
  { num: '03', title: 'Submit Solution', desc: 'Hit submit and our judge runs your code against all test cases in under a second.' },
  { num: '04', title: 'Get Results & Learn', desc: 'See which tests passed, read our editorial, and ask the AI assistant for deeper explanations.' },
]

function StepCircle({ num, delay, visible }: { num: string; delay: number; visible: boolean }) {
  const [animated, setAnimated] = useState(false)
  useEffect(() => {
    if (visible) setTimeout(() => setAnimated(true), delay)
  }, [visible, delay])
  return (
    <div style={{
      width: 56, height: 56, borderRadius: '50%', background: 'var(--color-surface)',
      border: '1px solid rgba(34,211,238,0.35)', display: 'flex', alignItems: 'center',
      justifyContent: 'center', margin: '0 auto 24px',
      boxShadow: animated ? '0 0 0 8px rgba(34,211,238,0.07), 0 0 20px rgba(34,211,238,0.12)' : '0 0 0 6px rgba(34,211,238,0.05)',
      animation: animated ? 'step-pop 0.45s cubic-bezier(0.22,1,0.36,1) both' : 'none',
      transition: 'box-shadow 0.4s',
    }}>
      <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 500, fontSize: '0.9rem', color: 'var(--color-accent)' }}>{num}</span>
    </div>
  )
}

function HowItWorks() {
  const { ref: lineRef, visible: lineVisible } = useReveal(200)
  const { ref: sectionRef, visible: sectionVisible } = useReveal()
  return (
    <section style={{ padding: '96px 24px' }}>
      <div ref={sectionRef} style={{ maxWidth: '1200px', margin: '0 auto' }}>
        <SectionHeading eyebrow="How It Works" title="From zero to accepted in 4 steps" />
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0', position: 'relative' }}>
          {/* Animated connector line */}
          <div ref={lineRef} style={{
            position: 'absolute', top: '28px', left: '12.5%', right: '12.5%', height: '1px',
            background: 'linear-gradient(90deg, transparent, rgba(34,211,238,0.4) 20%, rgba(34,211,238,0.4) 80%, transparent)',
            transformOrigin: 'left center',
            transform: lineVisible ? 'scaleX(1)' : 'scaleX(0)',
            transition: 'transform 0.9s cubic-bezier(0.22,1,0.36,1)',
          }} />
          {STEPS.map((step, i) => (
            <div key={step.num} style={{ padding: '0 20px', textAlign: 'center', position: 'relative' }}>
              <StepCircle num={step.num} delay={i * 120 + 300} visible={sectionVisible} />
              <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1rem', color: '#f8fafc', margin: '0 0 10px' }}>{step.title}</h3>
              <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.85rem', color: 'var(--color-muted)', lineHeight: 1.65, margin: 0 }}>{step.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

// ── AI Assistant ──────────────────────────────────────────────────────────────

const AI_CAPS = [
  { label: 'Smart Hints', desc: 'Nudges that guide without spoiling — revealed progressively as you need them.' },
  { label: 'Code Explanation', desc: 'Line-by-line walkthrough of your solution or the editorial in plain English.' },
  { label: 'Error Diagnosis', desc: 'Paste a runtime error or wrong answer and get a precise root cause analysis.' },
  { label: 'Complexity Analysis', desc: 'Instant Big-O breakdown for time and space with visual comparisons.' },
]

const CHAT_MSGS = [
  { role: 'user', text: 'My solution is O(n²) — can you help me optimize it?' },
  { role: 'ai', text: 'Your nested loops are the bottleneck. Try using a HashMap to reduce the inner scan to O(1) lookup. This brings overall complexity to O(n) time and O(n) space.' },
  { role: 'user', text: 'Yes, walk me through it step by step.' },
  { role: 'ai', text: 'In each iteration, compute complement = target − nums[i]. Check if complement exists in the map. If yes → return [map[complement], i]. Otherwise, store nums[i] → i and continue.' },
]

function TypingIndicator() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '4px', padding: '10px 14px' }}>
      {[0, 150, 300].map(d => (
        <div key={d} style={{
          width: 6, height: 6, borderRadius: '50%', background: 'var(--color-muted)',
          animation: `typing-dot 1.2s ${d}ms ease-in-out infinite`,
        }} />
      ))}
    </div>
  )
}

function AiSection() {
  const [active, setActive] = useState(0)
  const { ref: leftRef, visible: leftVisible } = useReveal()
  const { ref: rightRef, visible: rightVisible } = useReveal(150)
  return (
    <section style={{ background: 'var(--color-surface)', borderTop: '1px solid var(--color-border)', borderBottom: '1px solid var(--color-border)', padding: '96px 24px' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '64px', alignItems: 'start' }}>
        <div ref={leftRef} className={`reveal${leftVisible ? ' visible' : ''}`}>
          <Badge>AI-Powered</Badge>
          <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 'clamp(1.8rem, 3vw, 2.4rem)', color: '#f8fafc', margin: '16px 0 16px', lineHeight: 1.15, letterSpacing: '-0.02em' }}>
            Your personal coding tutor,{' '}
            <span style={{ background: 'linear-gradient(90deg, #f472b6, #a78bfa)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>always on</span>
          </h2>
          <p style={{ fontFamily: 'var(--font-body)', fontSize: '1rem', color: 'var(--color-muted)', lineHeight: 1.7, margin: '0 0 32px' }}>
            Stuck at 2am before an interview? Our AI assistant has seen every pattern and can explain any concept at any depth.
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {AI_CAPS.map((cap, i) => (
              <button key={i} onClick={() => setActive(i)} style={{
                textAlign: 'left', padding: '16px 18px', borderRadius: '8px',
                background: active === i ? 'rgba(167,139,250,0.1)' : 'transparent',
                border: `1px solid ${active === i ? 'rgba(167,139,250,0.3)' : 'var(--color-border)'}`,
                cursor: 'pointer', transition: 'all 0.2s',
              }}>
                <div style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: '0.9rem', color: active === i ? '#f8fafc' : 'var(--color-muted)', marginBottom: active === i ? '4px' : 0, transition: 'color 0.2s, margin 0.2s' }}>{cap.label}</div>
                <div style={{
                  fontFamily: 'var(--font-body)', fontSize: '0.83rem', color: 'var(--color-muted)', lineHeight: 1.55,
                  maxHeight: active === i ? '60px' : '0', overflow: 'hidden',
                  opacity: active === i ? 1 : 0, transition: 'max-height 0.3s ease, opacity 0.3s ease',
                }}>{cap.desc}</div>
              </button>
            ))}
          </div>
        </div>
        <div ref={rightRef} className={`reveal${rightVisible ? ' visible' : ''}`} style={{
          background: 'var(--color-bg)', border: '1px solid var(--color-border)',
          borderRadius: '12px', overflow: 'hidden',
          boxShadow: '0 20px 48px rgba(0,0,0,0.4)',
        }}>
          <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--color-border)', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#a78bfa', boxShadow: '0 0 8px #a78bfa', animation: 'blink 2.5s ease-in-out infinite' }} />
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--color-muted)' }}>CampusCode AI — gpt-4o tutor</span>
          </div>
          <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {CHAT_MSGS.map((m, i) => (
              <div key={i} style={{
                display: 'flex', justifyContent: m.role === 'user' ? 'flex-end' : 'flex-start',
                animation: `fade-up 0.4s ${i * 120}ms both`,
              }}>
                <div style={{
                  maxWidth: '82%', padding: '10px 14px',
                  borderRadius: m.role === 'user' ? '12px 12px 2px 12px' : '12px 12px 12px 2px',
                  background: m.role === 'user' ? 'rgba(34,211,238,0.1)' : 'var(--color-surface2)',
                  border: `1px solid ${m.role === 'user' ? 'rgba(34,211,238,0.18)' : 'var(--color-border)'}`,
                  fontFamily: 'var(--font-body)', fontSize: '0.82rem',
                  color: m.role === 'user' ? 'var(--color-accent)' : '#e2e8f0',
                  lineHeight: 1.6,
                }}>{m.text}</div>
              </div>
            ))}
            <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
              <div style={{ background: 'var(--color-surface2)', border: '1px solid var(--color-border)', borderRadius: '12px 12px 12px 2px' }}>
                <TypingIndicator />
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '4px', padding: '10px 12px', borderRadius: '8px', border: '1px solid var(--color-border)', background: 'var(--color-surface2)' }}>
              <span style={{ fontFamily: 'var(--font-body)', fontSize: '0.82rem', color: 'rgba(100,116,139,0.5)' }}>Ask anything about your code...</span>
              <div style={{ marginLeft: 'auto', width: 1.5, height: 16, background: 'var(--color-accent)', animation: 'blink 1s step-end infinite' }} />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

// ── Stats ─────────────────────────────────────────────────────────────────────

const STATS_DATA = [
  { raw: 42, suffix: 'K+', label: 'Active Students', sub: 'across 300+ colleges' },
  { raw: 1200, suffix: 'K+', label: 'Submissions', sub: 'processed this month', divisor: 1000, format: (n: number) => `${(n / 1000).toFixed(1)}M+` },
  { raw: 1280, suffix: '', label: 'Problems', sub: 'curated & tagged', format: (n: number) => n.toLocaleString() },
  { raw: 98, suffix: '%', label: 'Uptime', sub: 'in the last 12 months' },
]

function StatCard({ stat, visible, delay }: { stat: typeof STATS_DATA[0]; visible: boolean; delay: number }) {
  const count = useCountUp(stat.raw, visible, 1600)
  const display = stat.format ? stat.format(count) : `${count}${stat.suffix}`
  const [hov, setHov] = useState(false)
  return (
    <div
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        padding: '36px 32px', background: hov ? 'var(--color-surface2)' : 'var(--color-surface)',
        textAlign: 'center', transition: 'background 0.2s',
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateY(0)' : 'translateY(16px)',
        transition: `opacity 0.5s ${delay}ms, transform 0.5s ${delay}ms cubic-bezier(0.22,1,0.36,1), background 0.2s`,
      }}
    >
      <div style={{
        fontFamily: 'var(--font-display)', fontWeight: 800,
        fontSize: 'clamp(2rem, 3vw, 2.8rem)', color: 'var(--color-accent)',
        letterSpacing: '-0.02em', lineHeight: 1,
        textShadow: hov ? '0 0 24px rgba(34,211,238,0.4)' : 'none',
        transition: 'text-shadow 0.3s',
      }}>{display}</div>
      <div style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: '0.95rem', color: '#f8fafc', marginTop: '8px' }}>{stat.label}</div>
      <div style={{ fontFamily: 'var(--font-body)', fontSize: '0.8rem', color: 'var(--color-muted)', marginTop: '4px' }}>{stat.sub}</div>
    </div>
  )
}

function Stats() {
  const { ref, visible } = useReveal()
  return (
    <section style={{ padding: '96px 24px' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        <SectionHeading eyebrow="By the Numbers" title="Built for scale, designed for students" />
        <div ref={ref} style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1px', background: 'var(--color-border)', border: '1px solid var(--color-border)', borderRadius: '12px', overflow: 'hidden' }}>
          {STATS_DATA.map((s, i) => <StatCard key={i} stat={s} visible={visible} delay={i * 100} />)}
        </div>
      </div>
    </section>
  )
}

// ── CTA ───────────────────────────────────────────────────────────────────────

function CTA() {
  const { ref, visible } = useReveal()
  return (
    <section style={{ padding: '0 24px 96px' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        <div
          ref={ref}
          className={`cta-glow${visible ? '' : ''}`}
          style={{
            borderRadius: '16px', padding: '72px 64px', textAlign: 'center',
            position: 'relative', overflow: 'hidden',
            background: 'linear-gradient(135deg, rgba(34,211,238,0.08) 0%, rgba(167,139,250,0.08) 100%)',
            border: '1px solid rgba(34,211,238,0.15)',
            animation: visible ? 'border-glow 3s ease-in-out infinite' : 'none',
            opacity: visible ? 1 : 0,
            transform: visible ? 'translateY(0)' : 'translateY(20px)',
            transition: 'opacity 0.6s, transform 0.6s cubic-bezier(0.22,1,0.36,1)',
          }}
        >
          <div style={{
            position: 'absolute', inset: 0, opacity: 0.04,
            backgroundImage: 'linear-gradient(rgba(255,255,255,.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.5) 1px, transparent 1px)',
            backgroundSize: '32px 32px',
          }} />
          <div style={{ position: 'relative' }}>
            <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 'clamp(1.8rem, 3.5vw, 2.8rem)', color: '#f8fafc', margin: '0 0 16px', letterSpacing: '-0.02em' }}>
              Ready to start your coding journey?
            </h2>
            <p style={{ fontFamily: 'var(--font-body)', fontSize: '1.05rem', color: 'var(--color-muted)', margin: '0 0 36px', maxWidth: '480px', marginInline: 'auto', lineHeight: 1.65 }}>
              Join 42,000+ students who are sharpening their skills on CampusCode. Free to start — no credit card required.
            </p>
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
              <BtnPrimary>Create Free Account</BtnPrimary>
              <BtnGhost>View Problem Set</BtnGhost>
            </div>
            <p style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'rgba(100,116,139,0.7)', marginTop: '20px', letterSpacing: '0.06em' }}>
              FREE TIER · 200 PROBLEMS · NO CARD REQUIRED
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}

// ── Footer ────────────────────────────────────────────────────────────────────

const FOOTER_LINKS = {
  Platform: ['Problems', 'Contests', 'Leaderboard', 'Compiler'],
  Learn: ['Study Plans', 'Editorials', 'AI Tutor', 'Community'],
  Company: ['About', 'Blog', 'Careers', 'Press'],
  Legal: ['Privacy Policy', 'Terms of Service', 'Cookie Policy'],
}

function FooterLink({ children }: { children: React.ReactNode }) {
  const [hov, setHov] = useState(false)
  return (
    <a href="#"
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        fontFamily: 'var(--font-body)', fontSize: '0.85rem',
        color: hov ? '#f8fafc' : 'var(--color-muted)',
        textDecoration: 'none', transition: 'color 0.15s',
      }}
    >{children}</a>
  )
}

function Footer() {
  return (
    <footer style={{ borderTop: '1px solid var(--color-border)', padding: '64px 24px 32px' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr', gap: '40px', marginBottom: '56px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
              <div style={{ width: 28, height: 28, borderRadius: '6px', background: 'linear-gradient(135deg, var(--color-accent), var(--color-accent2))', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <svg width="14" height="14" fill="none" viewBox="0 0 14 14">
                  <path d="M2 4l4 3-4 3" stroke="#080c14" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M8 10h4" stroke="#080c14" strokeWidth="1.8" strokeLinecap="round"/>
                </svg>
              </div>
              <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1rem', color: '#f8fafc' }}>
                Campus<span style={{ color: 'var(--color-accent)' }}>Code</span>
              </span>
            </div>
            <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.85rem', color: 'var(--color-muted)', lineHeight: 1.65, maxWidth: '240px', margin: '0 0 20px' }}>
              The coding practice platform built for college students preparing for technical interviews.
            </p>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'rgba(100,116,139,0.5)' }}>© 2025 CampusCode, Inc.</div>
          </div>
          {Object.entries(FOOTER_LINKS).map(([section, links]) => (
            <div key={section}>
              <div style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: '0.8rem', color: '#f8fafc', marginBottom: '16px', letterSpacing: '0.04em', textTransform: 'uppercase' }}>{section}</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {links.map(l => <FooterLink key={l}>{l}</FooterLink>)}
              </div>
            </div>
          ))}
        </div>
        <div style={{ borderTop: '1px solid var(--color-border)', paddingTop: '24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'rgba(100,116,139,0.4)', letterSpacing: '0.06em' }}>BUILT FOR CAMPUS · VERSION 3.2.0</span>
          <div style={{ display: 'flex', gap: '16px' }}>
            {['GitHub', 'Discord', 'Twitter', 'LinkedIn'].map(s => (
              <FooterSocial key={s}>{s}</FooterSocial>
            ))}
          </div>
        </div>
      </div>
    </footer>
  )
}

function FooterSocial({ children }: { children: React.ReactNode }) {
  const [hov, setHov] = useState(false)
  return (
    <a href="#"
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        fontFamily: 'var(--font-body)', fontSize: '0.8rem',
        color: hov ? 'var(--color-accent)' : 'var(--color-muted)',
        textDecoration: 'none', transition: 'color 0.15s',
      }}
    >{children}</a>
  )
}

// ── App ───────────────────────────────────────────────────────────────────────

export default function App() {
  return (
    <div style={{ background: 'var(--color-bg)', minHeight: '100vh' }}>
      <Navbar />
      <Hero />
      <Features />
      <HowItWorks />
      <AiSection />
      <Stats />
      <CTA />
      <Footer />
    </div>
  )
}
