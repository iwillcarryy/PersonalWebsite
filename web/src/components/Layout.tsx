import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { useTheme } from '../theme/ThemeProvider'
import ThemeSwitcher from '../theme/ThemeSwitcher'

export default function Layout({ children }: { children: ReactNode }) {
  const { theme } = useTheme()

  return (
    <div className="relative min-h-screen">
      <header className="site-header fixed inset-x-0 top-0 z-40 flex items-center justify-between px-5 py-3 sm:px-8">
        {theme === 'minimal' ? (
          <div className="flex items-baseline">
            <Link to="/" className="min-brand">
              一个人的客厅
            </Link>
            <span className="min-header-meta">Portfolio — 2026</span>
          </div>
        ) : theme === 'tech' ? (
          <Link to="/" className="tech-brand">
            <span className="led blink" />
            SYS://一个人的客厅
          </Link>
        ) : (
          <Link to="/" className="brand text-lg transition-opacity hover:opacity-80 sm:text-xl">
            ✦ 一个人的客厅
          </Link>
        )}

        {theme === 'tech' ? (
          <div className="flex items-center gap-3">
            <span className="tech-online">
              <span className="led" />
              ONLINE
            </span>
            <ThemeSwitcher />
          </div>
        ) : (
          <ThemeSwitcher />
        )}
      </header>
      <main>{children}</main>
    </div>
  )
}
