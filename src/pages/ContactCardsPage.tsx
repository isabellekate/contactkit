import { Card } from '../components/ui/Card'
import { Container } from '../components/ui/Container'

export function ContactCardsPage() {
  return <Container className="grid gap-8 py-10 sm:py-16">
    <header className="grid gap-3"><h1 className="text-3xl font-bold tracking-tight text-primary sm:text-4xl">Contact Cards</h1><p className="max-w-2xl text-secondary">Plan and preview portable contact cards for individual contacts or a list.</p></header>
    <Card className="grid gap-3"><h2 className="text-lg font-semibold text-primary">Planned workflow</h2><p className="leading-relaxed text-secondary">Enter one contact or import CSV and XLSX data, map fields, review each card, then export individual or combined vCard files or a ZIP archive.</p><p className="text-sm font-semibold text-accent">In development — card creation and export are not available yet.</p></Card>
  </Container>
}
