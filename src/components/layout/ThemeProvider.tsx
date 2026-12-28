import { createContext, useContext, useMemo, useState, type CSSProperties, type ReactNode } from 'react'
import { themes, type ThemeName } from '../../types/theme'

type ThemeContextValue = { theme: ThemeName; setTheme: (theme: ThemeName) => void }
const ThemeContext = createContext<ThemeContextValue | null>(null)

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<ThemeName>('sunset')
  const value = useMemo(() => ({ theme, setTheme }), [theme])
  const palette = themes[theme]
  const style = Object.fromEntries(Object.entries(palette).map(([key, color]) => [`--theme-${key.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)}`, color])) as CSSProperties
  return <ThemeContext.Provider value={value}><div data-theme={theme} style={style} className="min-h-screen bg-background text-primary">{children}</div></ThemeContext.Provider>
}

export function useTheme() {
  const context = useContext(ThemeContext)
  if (!context) throw new Error('useTheme must be used inside ThemeProvider.')
  return context
}
