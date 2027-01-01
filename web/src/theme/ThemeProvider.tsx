import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { DEFAULT_THEME, THEME_STORAGE_KEY, isThemeId, type ThemeId } from './theme'

interface ThemeCtx {
  theme: ThemeId
  setTheme: (t: ThemeId) => void
}

const Ctx = createContext<ThemeCtx | null>(null)

function readInitial(): ThemeId {
  try {
    const v = localStorage.getItem(THEME_STORAGE_KEY)
    if (isThemeId(v)) return v
  } catch {
    /* 忽略读取失败 */
  }
  return DEFAULT_THEME
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<ThemeId>(readInitial)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme)
    } catch {
      /* 忽略写入失败 */
    }
  }, [theme])

  const value = useMemo(() => ({ theme, setTheme }), [theme])

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useTheme(): ThemeCtx {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error('useTheme 必须在 ThemeProvider 内使用')
  return ctx
}
