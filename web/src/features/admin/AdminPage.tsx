import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import AdminTitle from '../../components/AdminTitle'
import { formatDateTime } from '../../lib/datetime'

interface DayStat {
  day: string
  pv: number
  uv: number
}
interface StatsResp {
  ok: boolean
  days: number
  daily: DayStat[]
}
interface RegionStat {
  region: string
  pv: number
  uv: number
}
interface RecentItem {
  created_at: string
  path: string
  ip: string | null
  region: string
}

const TOKEN_KEY = 'pcw.admin_token'

export default function AdminPage() {
  const [token, setToken] = useState(() => {
    try {
      return localStorage.getItem(TOKEN_KEY) ?? ''
    } catch {
      return ''
    }
  })
  const [days, setDays] = useState(14)
  const [data, setData] = useState<StatsResp | null>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [regions, setRegions] = useState<RegionStat[]>([])
  const [recent, setRecent] = useState<RecentItem[]>([])

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      localStorage.setItem(TOKEN_KEY, token)
    } catch {
      /* ignore */
    }
    try {
      const headers = { 'x-admin-token': token }
      const [resDaily, resRegions, resRecent] = await Promise.all([
        fetch(`/api/stats/daily?days=${days}`, { headers }),
        fetch('/api/stats/regions?days=30', { headers }),
        fetch('/api/stats/recent?limit=100', { headers }),
      ])
      if (resDaily.status === 401) {
        setError('口令不对，或服务端未配置 ADMIN_TOKEN')
        setData(null)
        setRegions([])
        setRecent([])
      } else if (!resDaily.ok) {
        setError(`加载失败（${resDaily.status}）`)
        setData(null)
      } else {
        setData((await resDaily.json()) as StatsResp)
        setRegions(((await resRegions.json()) as { regions: RegionStat[] }).regions)
        setRecent(((await resRecent.json()) as { items: RecentItem[] }).items)
      }
    } catch {
      setError('网络错误')
    }
    setLoading(false)
  }, [token, days])

  // 用记住的口令自动试一次
  useEffect(() => {
    void load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function clearVisits() {
    if (!window.confirm('确定清空所有访问记录吗？此操作不可恢复。')) return
    await fetch('/api/stats/visits', {
      method: 'DELETE',
      headers: { 'x-admin-token': token },
    }).catch(() => {})
    void load()
  }

  const maxPv = data && data.daily.length ? Math.max(...data.daily.map((d) => d.pv), 1) : 1
  const totalPv = data ? data.daily.reduce((s, d) => s + d.pv, 0) : 0
  const totalUv = data ? data.daily.reduce((s, d) => s + d.uv, 0) : 0

  return (
    <div className="mx-auto max-w-2xl px-5 pb-24 pt-24">
      <AdminTitle section="访问统计" />
      <div className="mb-6 flex items-center justify-between">
        <span className="brand text-lg">📊 访问统计</span>
        <div className="flex items-center gap-3">
          <Link to="/admin/data" className="accent text-sm hover:underline">
            数据管理 →
          </Link>
          <Link to="/admin/ideas" className="accent text-sm hover:underline">
            想法管理 →
          </Link>
          <Link to="/admin/features" className="accent text-sm hover:underline">
            功能管理 →
          </Link>
          <span className="muted text-sm">仅自己可见</span>
        </div>
      </div>

      <div className="panel p-5">
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <input
            className="field flex-1"
            style={{ minWidth: '10rem' }}
            type="password"
            placeholder="管理口令 ADMIN_TOKEN"
            value={token}
            onChange={(e) => setToken(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') void load()
            }}
          />
          {[7, 14, 30].map((d) => (
            <button
              key={d}
              type="button"
              className={`chip ${days === d ? 'chip-active' : ''}`}
              onClick={() => setDays(d)}
            >
              {d}天
            </button>
          ))}
          <button type="button" className="btn" onClick={() => void load()} disabled={loading}>
            {loading ? '加载中…' : '刷新'}
          </button>
        </div>
        {error && <p className="muted mt-3 text-sm">{error}</p>}
        {data && (
          <div className="mt-3 flex gap-6 text-sm">
            <span>
              区间 PV <b>{totalPv}</b>
            </span>
            <span>
              区间 UV <b>{totalUv}</b>
            </span>
          </div>
        )}
      </div>

      <div className="panel mt-4 p-5">
        <div className="mb-3 flex items-baseline justify-between">
          <h3 className="section-title text-lg">每日访问</h3>
          <span className="muted text-xs">PV = 浏览量 · UV = 去重访客</span>
        </div>
        {data && data.daily.length > 0 ? (
          <div className="space-y-1.5">
            {data.daily.map((d) => {
              const w = Math.round((d.pv / maxPv) * 100)
              return (
                <div key={d.day} className="flex items-center gap-2 text-sm">
                  <span className="mono muted text-xs" style={{ width: '4.5rem' }}>
                    {d.day.slice(5)}
                  </span>
                  <div
                    style={{
                      flex: 1,
                      height: '0.7rem',
                      background: 'var(--surface-2)',
                      borderRadius: 999,
                      overflow: 'hidden',
                    }}
                  >
                    <div style={{ width: `${w}%`, height: '100%', background: 'var(--accent)' }} />
                  </div>
                  <span className="mono text-xs" style={{ width: '7rem', textAlign: 'right' }}>
                    PV {d.pv} · UV {d.uv}
                  </span>
                </div>
              )
            })}
          </div>
        ) : (
          <p className="muted text-sm">
            {loading ? '加载中…' : '暂无数据（输入正确口令后刷新，或先去逛逛站点产生访问）'}
          </p>
        )}
      </div>

      <div className="panel mt-4 p-5">
        <div className="mb-3 flex items-baseline justify-between">
          <h3 className="section-title text-lg">地区分布</h3>
          <span className="muted text-xs">近 30 天 · 按访客数</span>
        </div>
        {regions.length > 0 ? (
          <div className="space-y-1.5">
            {regions.map((r) => {
              const maxUv = Math.max(...regions.map((x) => x.uv), 1)
              const w = Math.round((r.uv / maxUv) * 100)
              return (
                <div key={r.region} className="flex items-center gap-2 text-sm">
                  <span className="muted text-xs" style={{ width: '7rem' }}>
                    {r.region}
                  </span>
                  <div
                    style={{
                      flex: 1,
                      height: '0.7rem',
                      background: 'var(--surface-2)',
                      borderRadius: 999,
                      overflow: 'hidden',
                    }}
                  >
                    <div style={{ width: `${w}%`, height: '100%', background: 'var(--accent)' }} />
                  </div>
                  <span className="mono text-xs" style={{ width: '6rem', textAlign: 'right' }}>
                    UV {r.uv} · PV {r.pv}
                  </span>
                </div>
              )
            })}
          </div>
        ) : (
          <p className="muted text-sm">暂无地区数据（未放 IP 库时统一显示“未知”）</p>
        )}
      </div>

      <div className="panel mt-4 p-5">
        <div className="mb-3 flex items-baseline justify-between">
          <h3 className="section-title text-lg">最近访问</h3>
          <span className="flex items-center gap-3">
            <span className="muted text-xs">时间 · IP(脱敏) · 路径 · 地区</span>
            <button
              type="button"
              className="muted text-xs hover:underline"
              onClick={() => void clearVisits()}
            >
              清空
            </button>
          </span>
        </div>
        {recent.length > 0 ? (
          <div className="space-y-1">
            {recent.map((v, i) => (
              <div
                key={i}
                className="flex items-center gap-2 text-xs"
                style={{ borderBottom: '1px solid var(--border)', paddingBottom: '0.3rem' }}
              >
                <span className="mono muted" style={{ width: '6.5rem' }}>
                  {formatDateTime(v.created_at)}
                </span>
                <span className="mono" style={{ width: '6rem' }}>
                  {v.ip ?? '—'}
                </span>
                <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {v.path}
                </span>
                <span className="muted" style={{ width: '6rem', textAlign: 'right' }}>
                  {v.region}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <p className="muted text-sm">暂无访问记录</p>
        )}
      </div>
    </div>
  )
}
