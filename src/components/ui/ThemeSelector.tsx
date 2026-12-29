import { themeNames } from '../../types/theme'
import { useTheme } from '../layout/ThemeProvider'

const labels = { sunset: 'Sunset', ocean: 'Ocean', sage: 'Sage', lavender: 'Lavender', midnight: 'Midnight' } as const

export function ThemeSelector() {
  const { theme, setTheme } = useTheme()
  return <label htmlFor="theme-selector" className="grid max-w-xs gap-1.5 text-sm font-medium text-primary">Color theme
    <select id="theme-selector" name="theme" value={theme} onChange={(event) => setTheme(event.target.value as typeof theme)} className="min-h-10 w-full min-w-0 rounded-lg border border-border bg-surface px-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus">
      {themeNames.map((name) => <option key={name} value={name}>{labels[name]}</option>)}
    </select>
  </label>
}
