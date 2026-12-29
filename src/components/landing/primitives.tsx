import { cva, type VariantProps } from 'class-variance-authority'
import type { ComponentProps, ReactNode } from 'react'
import { Link, type LinkProps } from 'react-router-dom'

import { cn } from '@/lib/utils'

import { Reveal } from './motion'

export function Container({ className, ...props }: ComponentProps<'div'>) {
  return <div className={cn('mx-auto w-full max-w-[1200px] px-5 sm:px-8', className)} {...props} />
}

export const buttonStyles = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-sm font-medium transition-[background-color,color,border-color,transform] duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cc-ring active:translate-y-px disabled:pointer-events-none disabled:opacity-60 cursor-pointer [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:transition-transform [&_svg]:duration-200 hover:[&_svg]:translate-x-0.5',
  {
    variants: {
      variant: {
        signal:
          'bg-cc-signal text-cc-signal-foreground hover:bg-cc-foreground hover:text-cc-background',
        ink: 'bg-cc-foreground text-cc-background hover:bg-cc-signal hover:text-cc-signal-foreground',
        outline:
          'border border-cc-foreground/25 text-cc-foreground hover:border-cc-foreground hover:bg-cc-foreground hover:text-cc-background',
        ghost: 'text-cc-foreground hover:bg-cc-accent',
        onSignal:
          'bg-cc-ink text-cc-ink-foreground hover:bg-cc-background hover:text-cc-foreground',
        outlineOnSignal:
          'border border-cc-signal-foreground/40 text-cc-signal-foreground hover:border-cc-signal-foreground hover:bg-cc-signal-foreground hover:text-cc-signal',
      },
      size: {
        sm: 'h-9 px-3.5 text-sm',
        md: 'h-10 px-4 text-sm',
        lg: 'h-12 px-6 text-[15px]',
      },
    },
    defaultVariants: { variant: 'ink', size: 'md' },
  },
)

type ButtonLinkProps = ComponentProps<'a'> & VariantProps<typeof buttonStyles>

export function ButtonLink({ className, variant, size, ...props }: ButtonLinkProps) {
  return <a className={cn(buttonStyles({ variant, size }), className)} {...props} />
}

type RouterButtonLinkProps = LinkProps & VariantProps<typeof buttonStyles>

export function RouterButtonLink({ className, variant, size, ...props }: RouterButtonLinkProps) {
  return <Link className={cn(buttonStyles({ variant, size }), className)} {...props} />
}

type ButtonProps = ComponentProps<'button'> & VariantProps<typeof buttonStyles>

export function ActionButton({ className, variant, size, type = 'button', ...props }: ButtonProps) {
  return <button type={type} className={cn(buttonStyles({ variant, size }), className)} {...props} />
}

export function Eyebrow({
  index,
  children,
  className,
}: {
  index: string
  children: ReactNode
  className?: string
}) {
  return (
    <p
      className={cn(
        'flex items-center gap-3 font-cc-mono text-xs uppercase tracking-[0.14em] text-cc-muted-foreground',
        className,
      )}
    >
      <span className="text-cc-signal-ink">{index}</span>
      <span aria-hidden="true" className="h-px w-8 bg-current opacity-40" />
      <span>{children}</span>
    </p>
  )
}

export function SectionHeading({
  index,
  label,
  title,
  children,
  className,
}: {
  index: string
  label: string
  title: ReactNode
  children?: ReactNode
  className?: string
}) {
  return (
    <Reveal className={cn('grid gap-6 lg:grid-cols-12 lg:gap-8', className)}>
      <div className="lg:col-span-7">
        <Eyebrow index={index}>{label}</Eyebrow>
        <h2 className="mt-5 font-cc-display text-[2rem] font-semibold leading-[1.08] tracking-tight text-balance sm:text-[2.6rem]">
          {title}
        </h2>
      </div>
      {children ? (
        <p className="max-w-md self-end text-base leading-relaxed text-cc-muted-foreground lg:col-span-5 lg:justify-self-end">
          {children}
        </p>
      ) : null}
    </Reveal>
  )
}

const difficultyStyles = {
  Easy: 'text-cc-pass-ink',
  Medium: 'text-cc-signal-ink',
  Hard: 'text-cc-destructive',
} as const

export type Difficulty = keyof typeof difficultyStyles

export function DifficultyTag({ level, className }: { level: Difficulty; className?: string }) {
  return (
    <span className={cn('font-cc-mono text-xs font-medium', difficultyStyles[level], className)}>
      {level}
    </span>
  )
}
