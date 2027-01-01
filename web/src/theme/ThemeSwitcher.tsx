import { useEffect, useRef, useState } from 'react'
import { THEMES } from './theme'
import { useTheme } from './ThemeProvider'

export default function ThemeSwitcher() {
  const { theme, setTheme } = useTheme()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const current = THEMES.find((t) => t.id === theme) ?? THEMES[0]

  useEffect(() => {
    function onDoc(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', onDoc)
    return () => document.removeEventListener('mousedown', onDoc)
  }, [])

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        className="chip"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <span
          className="inline-block h-2.5 w-2.5 rounded-full"
          style={{ background: current.dot }}
        />
        <span className="hidden sm:inline muted">风格</span>
        <span>{current.label}</span>
        <span className="text-xs opacity-60">▾</span>
      </button>

      {open && (
        <div className="panel absolute right-0 z-50 mt-2 w-60 p-1.5" role="listbox">
          {THEMES.map((t) => {
            const active = t.id === theme
            return (
              <button
                key={t.id}
                type="button"
                role="option"
                aria-selected={active}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm ${
                  active ? 'chip-active' : ''
                }`}
                onClick={() => {
                  setTheme(t.id)
                  setOpen(false)
                }}
              >
                <span
                  className="inline-block h-3 w-3 shrink-0 rounded-full"
                  style={{ background: t.dot, boxShadow: '0 0 0 1px rgba(0,0,0,.18)' }}
                />
                <span className="flex flex-col">
                  <span className="font-bold">{t.label}</span>
                  <span className="text-xs opacity-70">{t.desc}</span>
                </span>
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
