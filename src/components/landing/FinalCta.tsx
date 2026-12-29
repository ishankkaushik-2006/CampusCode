import { ArrowRight } from 'lucide-react'

import { Reveal } from './motion'
import { ButtonLink, Container, RouterButtonLink } from './primitives'

export function FinalCta() {
  return (
    <section id="start" className="bg-cc-signal text-cc-signal-foreground">
      <Container className="grid gap-10 py-20 sm:py-28 lg:grid-cols-12 lg:items-end">
        <Reveal className="lg:col-span-8">
          <p className="font-cc-mono text-xs uppercase tracking-[0.14em]">
            <span aria-hidden="true">$ </span>campuscode start
            <span
              aria-hidden="true"
              className="cc-blink ml-1 inline-block h-3.5 w-2 translate-y-0.5 bg-cc-signal-foreground"
            />
          </p>
          <h2 className="mt-6 font-cc-display text-[2.6rem] font-bold leading-[0.98] tracking-[-0.03em] text-balance sm:text-6xl lg:text-7xl">
            Your first Accepted is one problem away.
          </h2>
        </Reveal>
        <Reveal delay={140} className="lg:col-span-4">
          <p className="max-w-sm text-lg leading-relaxed">
            Jump into CampusCode and solve your next problem. Start with an easy one today — the
            hard ones get easier from there.
          </p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row">
            <RouterButtonLink to="/problems" variant="onSignal" size="lg">
              Start Coding <ArrowRight />
            </RouterButtonLink>
            <ButtonLink href="#problems" variant="outlineOnSignal" size="lg">
              Explore Problems
            </ButtonLink>
          </div>
        </Reveal>
      </Container>
    </section>
  )
}
