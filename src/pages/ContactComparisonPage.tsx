import { Card } from '../components/ui/Card'
import { Container } from '../components/ui/Container'

export function ContactComparisonPage() {
  return <Container className="grid gap-8 py-10 sm:py-16">
    <header className="grid gap-3"><h1 className="text-3xl font-bold tracking-tight text-primary sm:text-4xl">Contact Comparison</h1><p className="max-w-2xl text-secondary">Review differences between an existing contact book and a separate incoming list.</p></header>
    <Card className="grid gap-3"><h2 className="text-lg font-semibold text-primary">Planned workflow</h2><p className="leading-relaxed text-secondary">Load an existing VCF contact book and incoming CSV, XLSX, or VCF records, review exact and possible matches and conflicts, select new contacts, then export selected results.</p><p className="text-sm font-semibold text-accent">In development — comparison and export are not available yet.</p></Card>
  </Container>
}
