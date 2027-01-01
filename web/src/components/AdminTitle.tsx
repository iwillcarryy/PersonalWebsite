import { useTheme } from '../theme/ThemeProvider'

/** 管理类页面的统一标题，按风格呈现不同样式，表明这是"管理/控制台"页面 */
export default function AdminTitle({ section }: { section?: string }) {
  const { theme } = useTheme()
  if (theme === 'minimal') {
    return <div className="min-kicker mb-3">管理 · Admin{section ? ` — ${section}` : ''}</div>
  }
  if (theme === 'tech') {
    return (
      <div className="mono mb-3 text-sm" style={{ color: 'var(--accent)' }}>
        // ADMIN_CONSOLE{section ? ` :: ${section}` : ''}
      </div>
    )
  }
  return <div className="brand mb-3 text-lg">🗂 管理台{section ? ` · ${section}` : ''}</div>
}
