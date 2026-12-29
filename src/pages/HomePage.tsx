import { Card } from '../components/ui/Card'
import { Container } from '../components/ui/Container'

const tools = [
  { title: 'Email Formatter', description: 'Clean, organize, and export contact lists.', href: '#email-formatter' },
  { title: 'Contact Cards', description: 'Create contact cards for individual or bulk use.', href: '#contact-cards' },
  { title: 'Contact Comparison', description: 'Review differences between contact lists.', href: '#contact-comparison' },
]

export function HomePage() {
  return <div className="py-10 sm:py-16">
    <Container className="grid gap-12 sm:gap-16">
      <section className="rounded-2xl border border-border bg-surface p-6 shadow-sm sm:p-10">
        <div className="mb-6 h-1.5 w-24 rounded-full" style={{ backgroundImage: 'var(--theme-decorative)' }} aria-hidden="true" />
        <p className="mb-3 text-sm font-semibold uppercase tracking-wide text-accent">ContactKit</p>
        <h1 className="max-w-2xl text-4xl font-bold tracking-tight text-primary sm:text-5xl">Clean. Compare. Connect.</h1>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-secondary">A simple toolkit for formatting, organizing, and comparing contact information, right in your browser.</p>
        <a href="#tools" className="mt-7 inline-flex min-h-11 items-center rounded-lg bg-accent px-5 py-2.5 font-semibold text-button-foreground hover:bg-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus">Explore tools</a>
      </section>

      <section id="tools" aria-labelledby="tools-heading" className="grid gap-5 scroll-mt-6">
        <div>
          <h2 id="tools-heading" className="text-2xl font-bold tracking-tight text-primary">Explore the tools</h2>
          <p className="mt-2 text-secondary">Choose a workflow to format, create, or compare contact information.</p>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {tools.map((tool) => <Card key={tool.href} className="flex flex-col gap-3">
            <h3 className="text-lg font-semibold text-primary">{tool.title}</h3>
            <p className="flex-1 text-sm leading-relaxed text-secondary">{tool.description}</p>
            <a href={tool.href} className="w-fit rounded font-semibold text-accent underline-offset-4 hover:text-accent-hover hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus">Open {tool.title}</a>
          </Card>)}
        </div>
      </section>

      <section id="sample-data" aria-labelledby="samples-heading" className="grid gap-4 scroll-mt-6">
        <div><h2 id="samples-heading" className="text-2xl font-bold tracking-tight text-primary">Try fictional sample data</h2><p className="mt-2 text-secondary">Explore each workflow with example contacts before importing your own list.</p></div>
        <div className="grid gap-4 md:grid-cols-3">
          {[{ title: 'Email list', href: '#email-formatter' }, { title: 'Contact cards', href: '#contact-cards' }, { title: 'Contact comparison', href: '#contact-comparison' }].map((sample) => <Card key={sample.href} className="grid gap-3"><h3 className="font-semibold text-primary">{sample.title}</h3><p className="text-sm text-secondary">Open the tool and choose “Try sample data” to load its fictional dataset.</p><a href={sample.href} className="w-fit rounded font-semibold text-accent underline focus-visible:outline-2 focus-visible:outline-focus">Open sample workflow</a></Card>)}
        </div>
      </section>

      <section aria-labelledby="privacy-heading" className="grid gap-3 rounded-2xl border border-border bg-background p-6 sm:grid-cols-3 sm:gap-6 sm:p-8">
        <h2 id="privacy-heading" className="sr-only">Privacy and access</h2>
        <div><h3 className="font-semibold text-primary">Private by design</h3><p className="mt-1 text-sm leading-relaxed text-secondary">Contact processing stays in this browser. Your files are not uploaded.</p><a href="#/privacy" className="mt-2 inline-block rounded font-semibold text-accent underline-offset-4 hover:text-accent-hover hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus">Read Privacy &amp; Security</a></div>
        <div><h3 className="font-semibold text-primary">Free to use</h3><p className="mt-1 text-sm leading-relaxed text-secondary">No paid APIs or subscriptions are required.</p></div>
        <div><h3 className="font-semibold text-primary">No account needed</h3><p className="mt-1 text-sm leading-relaxed text-secondary">Use the tools without registration.</p></div>
      </section>
    </Container>
  </div>
}
