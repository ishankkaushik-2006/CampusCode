import React from 'react'
import logoSrc from '../assets/campuscode-logo.png'

export interface CampusCodeLogoProps {
  size?: number
  height?: number
  width?: number
  variant?: 'badge' | 'square' | 'natural'
  fit?: 'cover' | 'contain'
  glow?: boolean
  className?: string
  style?: React.CSSProperties
  alt?: string
}

export function CampusCodeLogo({
  size = 32,
  height,
  width,
  variant = 'badge',
  fit = 'cover',
  glow = true,
  className = '',
  style,
  alt = 'CampusCode Logo',
}: CampusCodeLogoProps) {
  const actualHeight = height || size
  const actualWidth = width || (variant === 'natural' ? Math.round(actualHeight * 1.701) : actualHeight)

  if (variant === 'natural') {
    return (
      <img
        src={logoSrc}
        alt={alt}
        className={`campuscode-logo-natural ${className}`}
        style={{
          height: `${actualHeight}px`,
          width: width ? `${width}px` : 'auto',
          aspectRatio: '655 / 385',
          objectFit: fit,
          display: 'inline-block',
          verticalAlign: 'middle',
          filter: glow
            ? 'drop-shadow(0 0 8px rgba(34, 211, 238, 0.45)) drop-shadow(0 0 16px rgba(167, 139, 250, 0.3))'
            : 'none',
          flexShrink: 0,
          ...style,
        }}
      />
    )
  }

  const borderRadius = Math.max(6, Math.round(actualHeight * 0.25))

  return (
    <div
      className={`campuscode-logo-badge ${className}`}
      style={{
        width: `${actualWidth}px`,
        height: `${actualHeight}px`,
        borderRadius: `${borderRadius}px`,
        overflow: 'hidden',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'radial-gradient(circle, rgba(0, 229, 255, 0.15) 0%, rgba(8, 12, 20, 0.95) 75%)',
        border: '1px solid rgba(34, 211, 238, 0.32)',
        boxShadow: glow
          ? '0 0 12px rgba(34, 211, 238, 0.35), 0 0 24px rgba(167, 139, 250, 0.18)'
          : 'none',
        flexShrink: 0,
        ...style,
      }}
    >
      <img
        src={logoSrc}
        alt={alt}
        style={{
          width: '100%',
          height: '100%',
          objectFit: fit,
          objectPosition: 'center',
          display: 'block',
        }}
      />
    </div>
  )
}

export default CampusCodeLogo
