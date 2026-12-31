import React, { useId } from 'react'

export interface CampusCodeMarkProps {
  size?: number
  inverted?: boolean
  glow?: boolean
  className?: string
  style?: React.CSSProperties
  title?: string
}

/**
 * Pure vector CampusCode brand mark — geometric folded bracket-C
 * with integrated closing code chevron (>) and purple-to-blue gradient.
 * Uses unique React useId() prefixes so multiple instances on one page
 * never share or collide on SVG gradient/clipPath IDs.
 */
export function CampusCodeMark({
  size,
  inverted = false,
  glow = false,
  className = '',
  style,
  title = 'CampusCode',
}: CampusCodeMarkProps) {
  const rawId = useId()
  const uid = rawId.replace(/:/g, '')

  const bgId = `${uid}-bg`
  const glowPurpleId = `${uid}-gp`
  const glowBlueId = `${uid}-gb`
  const borderId = `${uid}-bd`
  const upperId = `${uid}-up`
  const lowerId = `${uid}-lo`
  const chevronId = `${uid}-ch`
  const clipId = `${uid}-cl`

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      fill="none"
      role="img"
      aria-label={title}
      width={size}
      height={size}
      className={className}
      style={{
        display: 'block',
        flexShrink: 0,
        filter: glow
          ? 'drop-shadow(0 4px 14px rgba(99, 102, 241, 0.35)) drop-shadow(0 0 22px rgba(59, 130, 246, 0.2))'
          : undefined,
        ...style,
      }}
    >
      <defs>
        <linearGradient id={bgId} x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#14112B" />
          <stop offset="55%" stopColor="#10132A" />
          <stop offset="100%" stopColor="#0B1633" />
        </linearGradient>
        <radialGradient id={glowPurpleId} cx="20%" cy="14%" r="65%">
          <stop offset="0%" stopColor="#7C3AED" stopOpacity="0.38" />
          <stop offset="100%" stopColor="#7C3AED" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={glowBlueId} cx="84%" cy="88%" r="62%">
          <stop offset="0%" stopColor="#2563EB" stopOpacity="0.34" />
          <stop offset="100%" stopColor="#2563EB" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={borderId} x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#A78BFA" stopOpacity={inverted ? '0.78' : '0.62'} />
          <stop offset="50%" stopColor="#6366F1" stopOpacity={inverted ? '0.42' : '0.26'} />
          <stop offset="100%" stopColor="#38BDF8" stopOpacity={inverted ? '0.72' : '0.56'} />
        </linearGradient>
        <linearGradient id={upperId} x1="11" y1="36" x2="51" y2="14" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#A855F7" />
          <stop offset="45%" stopColor="#7C3AED" />
          <stop offset="100%" stopColor="#5B5BF6" />
        </linearGradient>
        <linearGradient id={lowerId} x1="20" y1="45" x2="51" y2="45" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#6366F1" />
          <stop offset="52%" stopColor="#3B82F6" />
          <stop offset="100%" stopColor="#38BDF8" />
        </linearGradient>
        <linearGradient id={chevronId} x1="33" y1="24" x2="43" y2="40" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#EEF2FF" />
          <stop offset="55%" stopColor="#BFDBFE" />
          <stop offset="100%" stopColor="#7DD3FC" />
        </linearGradient>
        <clipPath id={clipId}>
          <rect x="1.5" y="1.5" width="61" height="61" rx="15" />
        </clipPath>
      </defs>

      <g clipPath={`url(#${clipId})`}>
        <rect x="1.5" y="1.5" width="61" height="61" rx="15" fill={`url(#${bgId})`} />
        <rect x="1.5" y="1.5" width="61" height="61" fill={`url(#${glowPurpleId})`} />
        <rect x="1.5" y="1.5" width="61" height="61" fill={`url(#${glowBlueId})`} />
        <path
          d="M51.4 18.8 L47.2 14.6 C45.8 13.2 44 12.4 42 12.4 H30.2 C27.8 12.4 25.5 13.4 23.8 15.1 L12.3 26.6 C9.3 29.6 9.3 34.4 12.3 37.4 L16.8 41.9 L22.9 35.8 L19.6 32.5 C19.3 32.2 19.3 31.8 19.6 31.5 L29.1 22 C29.6 21.5 30.3 21.2 31.1 21.2 H41.8 C42.6 21.2 43.3 21.5 43.8 22 L46.1 24.3 Z"
          fill={`url(#${upperId})`}
        />
        <path
          d="M51.4 45.2 L47.2 49.4 C45.8 50.8 44 51.6 42 51.6 H30.2 C27.8 51.6 25.5 50.6 23.8 48.9 L19.8 44.9 L25.9 38.8 L29.1 42 C29.6 42.5 30.3 42.8 31.1 42.8 H41.8 C42.6 42.8 43.3 42.5 43.8 42 L46.1 39.7 Z"
          fill={`url(#${lowerId})`}
        />
        <path
          d="M34.2 26 L40.5 32 L34.2 38"
          stroke={`url(#${chevronId})`}
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
      <rect
        x="2.125"
        y="2.125"
        width="59.75"
        height="59.75"
        rx="14.375"
        stroke={`url(#${borderId})`}
        strokeWidth="1.25"
      />
    </svg>
  )
}

export interface CampusCodeLogoProps {
  size?: number
  height?: number
  width?: number
  variant?: 'badge' | 'square' | 'natural'
  glow?: boolean
  inverted?: boolean
  className?: string
  style?: React.CSSProperties
  alt?: string
}

export function CampusCodeLogo({
  size = 32,
  height,
  width,
  glow = false,
  inverted = false,
  className = '',
  style,
  alt = 'CampusCode Logo',
}: CampusCodeLogoProps) {
  const actualHeight = height || size
  const actualWidth = width || actualHeight

  return (
    <CampusCodeMark
      size={actualHeight}
      inverted={inverted}
      glow={glow}
      title={alt}
      className={className}
      style={{
        width: `${actualWidth}px`,
        height: `${actualHeight}px`,
        ...style,
      }}
    />
  )
}

export default CampusCodeLogo
