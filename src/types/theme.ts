export const themeNames = ['sunset', 'ocean', 'sage', 'lavender', 'midnight'] as const
export type ThemeName = (typeof themeNames)[number]

export type ThemePalette = {
  primary: string
  accent: string
  secondary: string
  border: string
  background: string
  surface: string
  accentHover: string
  focus: string
  disabled: string
  alertInfo: string
  alertSuccess: string
  alertWarning: string
  alertError: string
  buttonForeground: string
  disabledForeground: string
  decorative: string
}

export const themes: Record<ThemeName, ThemePalette> = {
  sunset: { primary:'#831843', accent:'#BE185D', secondary:'#9D526A', border:'#C07887', background:'#FFF7F3', surface:'#FFFFFF', accentHover:'#9D174D', focus:'#9D174D', disabled:'#E8C8CE', alertInfo:'#FCE7F3', alertSuccess:'#DCFCE7', alertWarning:'#FFEDD5', alertError:'#FFE4E6', buttonForeground:'#FFFFFF', disabledForeground:'#831843', decorative:'linear-gradient(110deg, #BE185D, #FB7185, #FB923C)' },
  ocean: { primary:'#0F172A', accent:'#2563EB', secondary:'#475569', border:'#8290A3', background:'#F8FAFC', surface:'#FFFFFF', accentHover:'#1D4ED8', focus:'#1D4ED8', disabled:'#CBD5E1', alertInfo:'#DBEAFE', alertSuccess:'#DCFCE7', alertWarning:'#FEF3C7', alertError:'#FEE2E2', buttonForeground:'#FFFFFF', disabledForeground:'#0F172A', decorative:'linear-gradient(110deg, #2563EB, #06B6D4)' },
  sage: { primary:'#294A3A', accent:'#437452', secondary:'#586C5E', border:'#7C927A', background:'#F3F7F0', surface:'#FFFFFF', accentHover:'#365E43', focus:'#365E43', disabled:'#C8D5C6', alertInfo:'#E0F2FE', alertSuccess:'#DCFCE7', alertWarning:'#FEF3C7', alertError:'#FEE2E2', buttonForeground:'#FFFFFF', disabledForeground:'#294A3A', decorative:'linear-gradient(110deg, #437452, #A3B18A)' },
  lavender: { primary:'#44335F', accent:'#7952A8', secondary:'#716480', border:'#9886AC', background:'#F8F5FC', surface:'#FFFFFF', accentHover:'#67428F', focus:'#67428F', disabled:'#D8CDE4', alertInfo:'#EDE9FE', alertSuccess:'#DCFCE7', alertWarning:'#FEF3C7', alertError:'#FEE2E2', buttonForeground:'#FFFFFF', disabledForeground:'#44335F', decorative:'linear-gradient(110deg, #7952A8, #C084FC)' },
  midnight: { primary:'#F1F5F9', accent:'#7894EA', secondary:'#A8B5C8', border:'#64748B', background:'#111827', surface:'#1E293B', accentHover:'#9BB0FA', focus:'#8BA7FF', disabled:'#475569', alertInfo:'#1E3A5F', alertSuccess:'#14532D', alertWarning:'#713F12', alertError:'#7F1D1D', buttonForeground:'#111827', disabledForeground:'#F1F5F9', decorative:'linear-gradient(110deg, #4166C5, #7C3AED)' },
}
