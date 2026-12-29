import { Reveal } from './motion'
import { Container, SectionHeading } from './primitives'

const STEPS = [
  {
    title: 'Explore a problem',
    body: 'Filter by topic, difficulty or search term and pick the next problem that stretches you.',
    artifact: 'topic:arrays · easy',
  },
  {
    title: 'Write your code',
    body: 'Read the statement and code side by side. Choose any supported language and start from a clean template.',
    artifact: 'solution.cpp',
  },
  {
    title: 'Run and submit',
    body: 'Check your logic on sample cases, then submit to be judged by Judge0 against hidden test cases.',
    artifact: 'Judge0 evaluation',
  },
  {
    title: 'Track and improve',
    body: 'Review verdicts in your submission history, track solved problems and refine your solution.',
    artifact: 'history & rankings',
  },
] as const

export function HowItWorks() {
  return (
    <section id="about" className="border-b border-cc-border bg-cc-surface">
      <Container className="py-20 sm:py-28">
        <SectionHeading
          index="02"
          label="How CampusCode works"
          title="From blank editor to accepted in four steps."
        >
          The loop is simple on purpose. Repeat it daily and the results show up in your
          confidence — and in your interviews.
        </SectionHeading>

        <ol className="mt-14 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((step, i) => (
            <Reveal as="li" key={step.title} delay={i * 110} className="relative">
              <div className="flex items-center gap-4">
                <span className="font-cc-display text-5xl font-semibold leading-none tracking-tight text-cc-foreground/90">
                  0{i + 1}
                </span>
                <span
                  aria-hidden="true"
                  className="cc-grow-x h-px grow bg-cc-foreground/25 [--grow-delay:250ms]"
                />
                {i < STEPS.length - 1 ? (
                  <span
                    aria-hidden="true"
                    className="hidden size-1.5 rotate-45 border-r border-t border-cc-foreground/50 lg:block"
                  />
                ) : (
                  <span aria-hidden="true" className="hidden size-1.5 bg-cc-signal lg:block" />
                )}
              </div>
              <h3 className="mt-6 font-cc-display text-xl font-semibold tracking-tight">
                {step.title}
              </h3>
              <p className="mt-2.5 text-[15px] leading-relaxed text-cc-muted-foreground">
                {step.body}
              </p>
              <p className="mt-5 inline-block border border-cc-border bg-cc-background px-2.5 py-1.5 font-cc-mono text-xs text-cc-foreground">
                {step.artifact}
              </p>
            </Reveal>
          ))}
        </ol>
      </Container>
    </section>
  )
}
