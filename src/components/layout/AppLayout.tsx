import type { ReactNode } from 'react'
import { Footer } from './Footer'
import { Header } from './Header'
import type { PageId } from './Navigation'

export function AppLayout({ activePage, children }: { activePage: PageId; children: ReactNode }) {
  return <div className="flex min-h-screen flex-col"><Header activePage={activePage} />{children}<Footer /></div>
}
