import { useState } from 'react'
import { Link } from 'react-router-dom'
import AdminTitle from '../../components/AdminTitle'
import { SWITCH_GROUPS, SWITCHES } from '../flags/catalog'
import { useFlags } from '../flags/context'

const TOKEN_KEY = 'pcw.admin_token'

export default function FeaturesAdminPage() {
  const [token, setToken] = useState(() => {
    try {
      return localStorage.getItem(TOKEN_KEY) ?? ''
    } catch {
      return ''
    }
  })
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')
  const { isOpen, refresh, ready } = useFlags()

  async function toggle(key: string, next: boolean) {
    setBusy(key)
    setError('')
    try {
      const res = await fetch(`/api/admin/features/${key}`, {
        method: 'PUT',
        headers: { 'x-admin-token': token, 'Content-Type': 'application/json' },
        body: JSON.stringify({ enabled: next }),
      })
      if (res.status === 401) {
        setError('口令不对，或服务端未配置 ADMIN_TOKEN')
        return
      }
      if (!res.ok) {
        setError(`保存失败（${res.status}）`)
        return
      }
      try {
        localStorage.setItem(TOKEN_KEY, token)
      } catch {
        /* ignore */
      }
      await refresh()
    } catch {
      setError('网络错误')
    } finally {
      setBusy('')
    }
  }

  const closedCount = SWITCHES.filter((s) => !isOpen(s.key)).length

  return (
    <div className="mx-auto max-w-2xl px-5 pb-24 pt-24">
      <AdminTitle section="功能管理" />

      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <span className="brand text-lg">🎛 功能管理</span>
        <div className="flex flex-wrap items-center gap-3">
          <Link to="/admin" className="accent text-sm hover:underline">
            访问统计 →
          </Link>
          <Link to="/admin/ideas" className="accent text-sm hover:underline">
            想法管理 →
          </Link>
          <Link to="/admin/data" className="accent text-sm hover:underline">
            数据管理 →
          </Link>
        </div>
      </div>

      <div className="panel p-5">
        <p className="muted text-sm leading-relaxed">
          关掉的入口会从首页与游戏厅消失，直接访问地址也会被挡住；改完立即对所有访客生效，不需要重新部署。
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <input
            className="field flex-1"
            type="password"
            placeholder="管理口令（ADMIN_TOKEN）"
            value={token}
            onChange={(e) => setToken(e.target.value)}
          />
          <button type="button" className="btn" onClick={() => void refresh()} disabled={!ready}>
            重新读取
          </button>
        </div>
        {error && <p className="accent mt-3 text-sm">{error}</p>}
        <p className="muted mt-3 text-sm">
          当前共 {SWITCHES.length} 项，已关闭 {closedCount} 项。
        </p>
      </div>

      {SWITCH_GROUPS.map((group) => (
        <section key={group.id} className="mt-6">
          <h2 className="section-title text-lg">{group.title}</h2>
          <p className="muted mt-1 text-sm">{group.desc}</p>
          <div className="panel mt-3 divide-y" style={{ borderColor: 'var(--border)' }}>
            {SWITCHES.filter((s) => s.group === group.id).map((s) => {
              const open = isOpen(s.key)
              return (
                <div key={s.key} className="flex items-center justify-between gap-3 p-4">
                  <div>
                    <p className="text-sm font-semibold">{s.label}</p>
                    <p className="muted mt-1 text-xs">{s.hint}</p>
                  </div>
                  <button
                    type="button"
                    className={`chip ${open ? 'chip-active' : ''}`}
                    disabled={busy === s.key}
                    onClick={() => void toggle(s.key, !open)}
                  >
                    {busy === s.key ? '保存中…' : open ? '开放中' : '已关闭'}
                  </button>
                </div>
              )
            })}
          </div>
        </section>
      ))}
    </div>
  )
}
