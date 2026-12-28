import { Card } from '../components/ui/Card'
import { Container } from '../components/ui/Container'

export function EmailFormatterPage() {
  return <Container className="grid gap-8 py-10 sm:py-16">
    <header className="grid gap-3"><h1 className="text-3xl font-bold tracking-tight text-primary sm:text-4xl">Email Formatter</h1><p className="max-w-2xl text-secondary">Prepare contact lists for review, cleanup, and export in one browser-based workflow.</p></header>
    <Card className="grid gap-3"><h2 className="text-lg font-semibold text-primary">Planned workflow</h2><p className="leading-relaxed text-secondary">Paste contact information or import CSV and XLSX files, map columns, review original values, clean and sort records, manage duplicates, then copy or export the reviewed list.</p><p className="text-sm font-semibold text-accent">In development — processing is not available yet.</p></Card>
  </Container>
}
