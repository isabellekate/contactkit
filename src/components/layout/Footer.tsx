import { Container } from '../ui/Container'

export function Footer() {
  return <footer className="mt-auto border-t border-border bg-surface py-5 text-sm text-secondary">
    <Container className="grid gap-3 sm:flex sm:items-center sm:justify-between">
      <span>ContactKit · Clean. Compare. Connect.</span>
      <div className="grid gap-2 sm:flex sm:items-center sm:gap-5">
        <span>Contact data stays in your browser and is not saved automatically.</span>
        <a href="#/help" className="w-fit font-semibold text-accent underline-offset-4 hover:text-accent-hover hover:underline focus-visible:outline-2 focus-visible:outline-focus">Help</a>
        <a href="#/about" className="w-fit font-semibold text-accent underline-offset-4 hover:text-accent-hover hover:underline focus-visible:outline-2 focus-visible:outline-focus">About</a>
        <a href="#/privacy" className="w-fit font-semibold text-accent underline-offset-4 hover:text-accent-hover hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus">Privacy &amp; Security</a>
      </div>
    </Container>
  </footer>
}
