import {
  createElement,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react'

/**
 * "static" – rendered as-is (already on screen at load)
 * "hidden" – below the fold, waiting to scroll into view
 * "shown"  – scrolled into view, transition has been triggered
 */
type RevealState = 'static' | 'hidden' | 'shown'

function useReveal<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const [state, setState] = useState<RevealState>('static')

  useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    if (el.getBoundingClientRect().top < window.innerHeight * 0.92) return

    setState('hidden')
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setState('shown')
          observer.disconnect()
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.05 },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return { ref, state }
}

type RevealTag = 'div' | 'li' | 'dl' | 'ul' | 'ol'

export function Reveal({
  as = 'div',
  delay = 0,
  className,
  children,
}: {
  as?: RevealTag
  delay?: number
  className?: string
  children: ReactNode
}) {
  const { ref, state } = useReveal<HTMLElement>()
  return createElement(
    as,
    {
      ref,
      className,
      'data-reveal': state === 'static' ? undefined : state,
      style: delay ? ({ '--reveal-delay': `${delay}ms` } as CSSProperties) : undefined,
    },
    children,
  )
}

const NUMBER_RE = /^(\D*)([\d,.]+)(.*)$/

function formatLike(sample: string, n: number) {
  const decimals = sample.includes('.') ? (sample.split('.')[1]?.length ?? 0) : 0
  return sample.includes(',')
    ? n.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })
    : n.toFixed(decimals)
}

/** Counts up to a formatted figure such as "4", "12" or "1,240" when it scrolls into view. */
export function CountUp({ value, duration = 1100 }: { value: string; duration?: number }) {
  const { ref, state } = useReveal<HTMLSpanElement>()
  const [shown, setShown] = useState(value)

  useEffect(() => {
    const match = NUMBER_RE.exec(value)
    const sample = match?.[2]
    if (state === 'static' || !match || !sample) {
      setShown(value)
      return
    }
    const prefix = match[1] ?? ''
    const suffix = match[3] ?? ''
    const target = Number.parseFloat(sample.replace(/,/g, ''))
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (state === 'hidden') {
      if (!reduced) setShown(prefix + formatLike(sample, 0) + suffix)
      return
    }
    if (reduced || !Number.isFinite(target)) {
      setShown(value)
      return
    }
    let frame = 0
    const startedAt = performance.now()
    const tick = (now: number) => {
      const t = Math.min(1, (now - startedAt) / duration)
      const eased = 1 - (1 - t) ** 4
      setShown(t >= 1 ? value : prefix + formatLike(sample, target * eased) + suffix)
      if (t < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [state, value, duration])

  return (
    <span ref={ref} aria-label={value}>
      <span aria-hidden="true">{shown}</span>
    </span>
  )
}
