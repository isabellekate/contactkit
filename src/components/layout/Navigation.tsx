import type { ReactNode } from 'react'

export const destinations = [
  { id: 'home', label: 'Home' },
  { id: 'email-formatter', label: 'Email Formatter' },
  { id: 'contact-cards', label: 'Contact Cards' },
  { id: 'contact-comparison', label: 'Contact Comparison' },
  { id: '/privacy', label: 'Privacy & Security' },
] as const

export const utilityDestinations = [
  { id: '/help', label: 'Help' },
  { id: '/about', label: 'About' },
] as const

export type PageId = (typeof destinations)[number]['id'] | (typeof utilityDestinations)[number]['id']

function Links({ activePage }: { activePage: PageId }) {
  return <ul className="m-0 flex list-none flex-col gap-1 p-0 sm:flex-row sm:gap-2">{destinations.map(({ id, label }) => <li key={id}><a href={`#${id}`} aria-current={activePage === id ? 'page' : undefined} className={`block rounded-lg px-3 py-2 text-sm font-medium hover:bg-background focus-visible:outline-2 focus-visible:outline-focus ${activePage === id ? 'bg-background text-primary' : 'text-secondary'}`}>{label}</a></li>)}</ul>
}

export function Navigation({ activePage }: { activePage: PageId }) {
  return <nav aria-label="Main navigation">
    <div className="hidden sm:block"><Links activePage={activePage} /></div>
    <details className="sm:hidden">
      <summary className="cursor-pointer rounded-lg border border-border bg-surface px-3 py-2 text-sm font-medium text-primary">Menu</summary>
      <div className="absolute left-4 right-4 z-10 mt-2 rounded-xl border border-border bg-surface p-2 shadow-lg"><Links activePage={activePage} /></div>
    </details>
  </nav>
}

export function CurrentPageHeading({ activePage }: { activePage: PageId }): ReactNode {
  return [...destinations, ...utilityDestinations].find(({ id }) => id === activePage)?.label ?? 'Home'
}
