import { useEffect, useState } from 'react'
import { AppLayout } from './components/layout/AppLayout'
import { ThemeProvider } from './components/layout/ThemeProvider'
import { destinations, type PageId } from './components/layout/Navigation'
import { HomePage } from './pages/HomePage'
import { EmailFormatterPage } from './pages/EmailFormatterPage'
import { ContactCardsPage } from './pages/ContactCardsPage'
import { ContactComparisonPage } from './pages/ContactComparisonPage'

function readPageFromHash(): PageId {
  const id = window.location.hash.slice(1)
  return destinations.some((page) => page.id === id) ? id as PageId : 'home'
}

function App() {
  const [activePage, setActivePage] = useState<PageId>(readPageFromHash)

  useEffect(() => {
    const updatePage = () => setActivePage(readPageFromHash())
    window.addEventListener('hashchange', updatePage)
    return () => window.removeEventListener('hashchange', updatePage)
  }, [])

  return <ThemeProvider>
    <AppLayout activePage={activePage}>
      <main id="main-content" className="flex-1">
        {activePage === 'home' && <HomePage />}
        {activePage === 'email-formatter' && <EmailFormatterPage />}
        {activePage === 'contact-cards' && <ContactCardsPage />}
        {activePage === 'contact-comparison' && <ContactComparisonPage />}
      </main>
    </AppLayout>
  </ThemeProvider>
}

export default App
