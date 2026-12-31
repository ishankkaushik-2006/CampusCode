import { Menu, X } from 'lucide-react'
import { useState } from 'react'

import { NAV_LINKS } from './data'
import { Logo } from './Logo'
import { ActionButton, Container, RouterButtonLink } from './primitives'

export function SiteNav({ onOpenRoleModal }: { onOpenRoleModal: () => void }) {
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)

  return (
    <header className="sticky top-0 z-40 border-b border-cc-border bg-cc-background/90 backdrop-blur-md">
      <Container className="flex h-16 items-center justify-between gap-6">
        <a
          href="#top"
          aria-label="CampusCode home"
          className="inline-flex shrink-0 items-center rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cc-ring"
        >
          <Logo />
        </a>

        <nav aria-label="Primary" className="hidden md:block">
          <ul className="flex items-center gap-1">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  className="group relative block rounded-sm px-3.5 py-2 text-sm font-medium text-cc-muted-foreground transition-colors hover:text-cc-foreground focus-visible:outline-2 focus-visible:outline-cc-ring"
                >
                  {link.label}
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-3.5 -bottom-[13px] h-0.5 origin-left scale-x-0 bg-cc-signal transition-transform duration-200 group-hover:scale-x-100"
                  />
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          <RouterButtonLink to="/login-portal" variant="ghost" size="sm">
            Login
          </RouterButtonLink>
          <ActionButton onClick={onOpenRoleModal} variant="ink" size="sm">
            Get Started
          </ActionButton>
        </div>

        <button
          type="button"
          className="inline-flex size-10 cursor-pointer items-center justify-center rounded-sm border border-cc-border text-cc-foreground transition-colors hover:bg-cc-accent focus-visible:outline-2 focus-visible:outline-cc-ring md:hidden"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </Container>

      {open ? (
        <div id="mobile-menu" className="border-t border-cc-border bg-cc-background md:hidden">
          <Container className="py-4">
            <nav aria-label="Mobile">
              <ul className="divide-y divide-cc-border">
                {NAV_LINKS.map((link, i) => (
                  <li key={link.href}>
                    <a
                      href={link.href}
                      onClick={close}
                      className="flex items-center justify-between py-3.5 text-base font-medium text-cc-foreground"
                    >
                      {link.label}
                      <span className="font-cc-mono text-xs text-cc-muted-foreground">0{i + 1}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <RouterButtonLink to="/login-portal" variant="outline" onClick={close}>
                Login
              </RouterButtonLink>
              <ActionButton
                variant="ink"
                onClick={() => {
                  close()
                  onOpenRoleModal()
                }}
              >
                Get Started
              </ActionButton>
            </div>
          </Container>
        </div>
      ) : null}
    </header>
  )
}
