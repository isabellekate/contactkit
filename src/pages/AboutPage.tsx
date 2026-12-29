import { Card } from '../components/ui/Card'
import { Container } from '../components/ui/Container'

export function AboutPage() {
  return <Container className="grid gap-8 py-8 sm:py-12">
    <header className="grid gap-3"><p className="text-sm font-semibold uppercase tracking-wide text-accent">About ContactKit</p><h1 className="text-3xl font-bold tracking-tight text-primary sm:text-4xl">Clean. Compare. Connect.</h1><p className="max-w-3xl text-lg leading-relaxed text-secondary">ContactKit is a free, practical toolkit for making everyday contact-list work clearer and more efficient.</p></header>
    <section aria-labelledby="about-mission" className="rounded-2xl border border-border bg-background p-6 sm:p-8"><h2 id="about-mission" className="text-xl font-semibold text-primary">The mission</h2><p className="mt-3 max-w-3xl leading-relaxed text-secondary">The project brings together software development, problem-solving, and practical tools that improve everyday efficiency. Its three tools format email lists, create contact cards, and compare existing and incoming contacts.</p><p className="mt-3 leading-relaxed text-secondary">Contact processing is designed to stay in the browser, with no account required and no paid service needed.</p></section>
    <div className="grid gap-4 md:grid-cols-2">
      <Card className="grid content-start gap-3"><h2 className="text-lg font-semibold text-primary">Built by</h2><p className="text-secondary"><strong className="text-primary">Isabelle Connealy</strong><br />Computer Science student at Kansas State University</p></Card>
      <Card className="grid content-start gap-3"><h2 className="text-lg font-semibold text-primary">Technology</h2><p className="leading-relaxed text-secondary">React, TypeScript, Vite, and Tailwind CSS. Contact files are processed by the application in the browser.</p></Card>
      <Card className="grid content-start gap-3 md:col-span-2"><h2 className="text-lg font-semibold text-primary">Development transparency</h2><p className="leading-relaxed text-secondary">AI-assisted development tools, including ChatGPT and Codex, were used during development. The implementation and project content are reviewed as part of the development process.</p><p className="text-sm text-secondary">Release status: ContactKit 1.0.0 is prepared for GitHub Pages. Deployment and production verification are pending. Intended URL: <a className="underline" href="https://isabellekate.github.io/contactkit/">isabellekate.github.io/contactkit</a>.</p><p className="text-sm text-secondary">ContactKit is licensed under the MIT License. See the repository license and third-party notices.</p></Card>
    </div>
  </Container>
}
