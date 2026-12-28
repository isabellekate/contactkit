import { Container } from '../ui/Container'
import { ThemeSelector } from '../ui/ThemeSelector'
import { Navigation, type PageId } from './Navigation'

export function Header({ activePage }: { activePage: PageId }) {
  return <header className="border-b border-border bg-surface">
    <Container className="grid gap-4 py-4 md:grid-cols-[1fr_auto] md:items-center">
      <div className="flex items-center justify-between gap-4">
        <a href="#home" className="text-xl font-bold tracking-tight text-primary focus-visible:outline-2 focus-visible:outline-focus">ContactKit</a>
        <div className="md:hidden"><Navigation activePage={activePage} /></div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="hidden md:block"><Navigation activePage={activePage} /></div>
        <ThemeSelector />
      </div>
    </Container>
  </header>
}
