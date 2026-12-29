import logoSrc from '@/assets/campuscode-logo.png'
import { cn } from '@/lib/utils'

export function LogoMark({ className, inverted = false }: { className?: string; inverted?: boolean }) {
  return (
    <span
      className={cn(
        'inline-flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-[5px] border',
        inverted
          ? 'border-cc-editor-line bg-cc-editor-raised'
          : 'border-cc-ink bg-cc-ink',
        className,
      )}
    >
      <img
        src={logoSrc}
        alt="CampusCode"
        className="size-full object-cover object-center"
      />
    </span>
  )
}

export function Logo({ className, inverted = false }: { className?: string; inverted?: boolean }) {
  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <LogoMark inverted={inverted} />
      <span
        className={cn(
          'font-cc-display text-[1.15rem] font-semibold tracking-tight',
          inverted ? 'text-cc-ink-foreground' : 'text-cc-foreground',
        )}
      >
        Campus<span className={inverted ? 'text-cc-signal' : 'text-cc-signal-ink'}>Code</span>
      </span>
    </span>
  )
}
