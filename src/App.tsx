import { useEffect, useState } from 'react'
import { AppLayout } from './components/layout/AppLayout'
import { ThemeProvider } from './components/layout/ThemeProvider'
import { destinations, utilityDestinations, type PageId } from './components/layout/Navigation'
import { HomePage } from './pages/HomePage'
import { EmailFormatterPage } from './pages/EmailFormatterPage'
import { ContactCardsPage } from './pages/ContactCardsPage'
import { ContactComparisonPage } from './pages/ContactComparisonPage'
import { PrivacyPage } from './pages/PrivacyPage'
import { HelpPage } from './pages/HelpPage'
import { AboutPage } from './pages/AboutPage'

function readPageFromHash(): PageId {
  const id = window.location.hash.slice(1)
  return [...destinations, ...utilityDestinations].some((page) => page.id === id) ? id as PageId : 'home'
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
      <main id="main-content" className="min-w-0 flex-1">
        {activePage === 'home' && <HomePage />}
        {activePage === 'email-formatter' && <EmailFormatterPage />}
        {activePage === 'contact-cards' && <ContactCardsPage />}
        {activePage === 'contact-comparison' && <ContactComparisonPage />}
        {activePage === '/privacy' && <PrivacyPage />}
        {activePage === '/help' && <HelpPage />}
        {activePage === '/about' && <AboutPage />}
      </main>
    </AppLayout>
  </ThemeProvider>
}

export default App
