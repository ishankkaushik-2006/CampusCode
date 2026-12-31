import { CampusCodeMark } from '@/components/CampusCodeLogo'
import { cn } from '@/lib/utils'

export function LogoMark({ className, inverted = false }: { className?: string; inverted?: boolean }) {
  return (
    <span className={cn('inline-flex size-8 shrink-0 items-center justify-center', className)}>
      <CampusCodeMark
        inverted={inverted}
        className="size-full"
        title="CampusCode"
      />
    </span>
  )
}

export function Logo({ className, inverted = false }: { className?: string; inverted?: boolean }) {
  return (
    <span className={cn('inline-flex shrink-0 items-center gap-2.5 whitespace-nowrap', className)}>
      <LogoMark inverted={inverted} />
      <span
        className={cn(
          'font-cc-display text-[1.15rem] font-semibold leading-none tracking-[-0.02em]',
          inverted ? 'text-cc-ink-foreground' : 'text-cc-foreground',
        )}
      >
        Campus
        <span
          className={cn(
            'bg-clip-text text-transparent',
            inverted
              ? 'bg-gradient-to-r from-[#A78BFA] via-[#818CF8] to-[#38BDF8]'
              : 'bg-gradient-to-r from-[#7C3AED] via-[#4F46E5] to-[#2563EB]',
          )}
        >
          Code
        </span>
      </span>
    </span>
  )
}
