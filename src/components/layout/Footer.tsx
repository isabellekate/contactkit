import { Container } from '../ui/Container'

export function Footer() {
  return <footer className="mt-auto border-t border-border bg-surface py-5 text-sm text-secondary">
    <Container className="grid gap-1 sm:flex sm:items-center sm:justify-between">
      <span>ContactKit · Clean. Compare. Connect.</span>
      <span>Contact data stays in your browser and is not saved automatically.</span>
    </Container>
  </footer>
}
