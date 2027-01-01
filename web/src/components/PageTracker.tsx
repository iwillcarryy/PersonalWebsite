import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

/** 确保每个浏览器都有一个稳定 id（也用于排行榜去重），隐私友好、不收集个人信息 */
function ensureClientId(): string {
  try {
    let id = localStorage.getItem('pcw.client_id')
    if (!id) {
      id =
        typeof crypto !== 'undefined' && 'randomUUID' in crypto
          ? crypto.randomUUID()
          : `c-${Date.now()}-${Math.random().toString(16).slice(2)}`
      localStorage.setItem('pcw.client_id', id)
    }
    return id
  } catch {
    return ''
  }
}

/** 路由变化时上报一次浏览（PV）；不阻塞页面 */
export default function PageTracker() {
  const { pathname } = useLocation()

  useEffect(() => {
    try {
      if (localStorage.getItem('pcw.no_track') === '1') return
    } catch {
      /* ignore */
    }
    if (pathname.startsWith('/admin')) return

    const body = JSON.stringify({
      path: pathname,
      client_id: ensureClientId(),
      referrer: typeof document !== 'undefined' ? document.referrer || '' : '',
    })

    try {
      const blob = new Blob([body], { type: 'application/json' })
      if (navigator.sendBeacon) {
        navigator.sendBeacon('/api/track', blob)
        return
      }
    } catch {
      /* 回退到 fetch */
    }
    void fetch('/api/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      keepalive: true,
      body,
    }).catch(() => {})
  }, [pathname])

  return null
}
