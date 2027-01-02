import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'

type Overrides = Record<string, boolean>

interface FlagsValue {
  /** 是否已经从后端拿到开关（没拿到时按"全部开放"处理，避免站点打不开） */
  ready: boolean
  isOpen: (key: string) => boolean
  refresh: () => Promise<void>
}

const FlagsContext = createContext<FlagsValue>({
  ready: false,
  isOpen: () => true,
  refresh: async () => {},
})

export function FlagsProvider({ children }: { children: ReactNode }) {
  const [overrides, setOverrides] = useState<Overrides>({})
  const [ready, setReady] = useState(false)

  async function refresh() {
    try {
      const res = await fetch('/api/features')
      if (!res.ok) throw new Error(String(res.status))
      const data = (await res.json()) as { overrides?: Overrides }
      setOverrides(data.overrides ?? {})
    } catch {
      setOverrides({})
    } finally {
      setReady(true)
    }
  }

  useEffect(() => {
    void refresh()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const value = useMemo<FlagsValue>(
    () => ({ ready, isOpen: (key: string) => overrides[key] !== false, refresh }),
    // refresh 只依赖 setState，无需纳入依赖
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [ready, overrides],
  )

  return <FlagsContext.Provider value={value}>{children}</FlagsContext.Provider>
}

export function useFlags(): FlagsValue {
  return useContext(FlagsContext)
}
