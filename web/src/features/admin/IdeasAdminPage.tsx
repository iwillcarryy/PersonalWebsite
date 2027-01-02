import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import AdminTitle from '../../components/AdminTitle'
import { formatDateTime } from '../../lib/datetime'

interface Idea {
  id: number
  created_at: string
  category: string | null
  nickname: string | null
  contact: string | null
  content: string
  status: string
}

const TOKEN_KEY = 'pcw.admin_token'

export default function IdeasAdminPage() {
  const [token, setToken] = useState(() => {
    try {
      return localStorage.getItem(TOKEN_KEY) ?? ''
    } catch {
      return ''
    }
  })
  const [items, setItems] = useState<Idea[]>([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      localStorage.setItem(TOKEN_KEY, token)
    } catch {
      /* ignore */
    }
    try {
      const res = await fetch('/api/ideas/admin?limit=200', {
        headers: { 'x-admin-token': token },
      })
      if (res.status === 401) {
        setError('口令不对，或服务端未配置 ADMIN_TOKEN')
        setItems([])
      } else if (!res.ok) {
        setError(`加载失败（${res.status}）`)
      } else {
        const data = (await res.json()) as { items: Idea[] }
        setItems(data.items)
      }
    } catch {
      setError('网络错误')
    }
    setLoading(false)
  }, [token])

  useEffect(() => {
    void load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function markRead(id: number) {
    await fetch(`/api/ideas/admin/${id}/read`, {
      method: 'POST',
      headers: { 'x-admin-token': token },
    }).catch(() => {})
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, status: 'read' } : it)))
  }

  async function remove(id: number) {
    await fetch(`/api/ideas/admin/${id}`, {
      method: 'DELETE',
      headers: { 'x-admin-token': token },
    }).catch(() => {})
    setItems((prev) => prev.filter((it) => it.id !== id))
  }

  return (
    <div className="mx-auto max-w-2xl px-5 pb-24 pt-24">
      <AdminTitle section="想法管理" />
      <div className="mb-6 flex items-center justify-between">
        <span className="brand text-lg">💡 想法管理</span>
        <div className="flex items-center gap-3">
          <Link to="/admin" className="muted text-sm hover:underline">
            ← 访问统计
          </Link>
          <Link to="/admin/features" className="accent text-sm hover:underline">
            功能管理 →
          </Link>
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
          <button type="button" className="btn" onClick={() => void load()} disabled={loading}>
            {loading ? '加载中…' : '刷新'}
          </button>
        </div>
        {error && <p className="muted mt-3 text-sm">{error}</p>}
        {!error && (
          <p className="muted mt-3 text-sm">
            共 {items.length} 条 · 未读 {items.filter((i) => i.status !== 'read').length}
          </p>
        )}
      </div>

      <div className="mt-4 space-y-3">
        {items.length === 0 ? (
          <p className="muted text-sm">{loading ? '加载中…' : '还没有收到想法（输入正确口令后刷新）'}</p>
        ) : (
          items.map((it) => {
            const unread = it.status !== 'read'
            return (
              <div
                key={it.id}
                className="panel p-4"
                style={unread ? { borderColor: 'var(--accent)' } : undefined}
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="mono muted">
                    #{it.id} · {formatDateTime(it.created_at)}
                  </span>
                  <span className="chip">{it.category ?? '未分类'}</span>
                </div>
                <p className="mt-2 whitespace-pre-wrap text-sm">{it.content}</p>
                <div className="mt-3 flex items-center justify-between text-xs">
                  <span className="muted">
                    署名：{it.nickname ?? '匿名'}
                    {it.contact ? ` · 联系：${it.contact}` : ''}
                  </span>
                  <span className="flex items-center gap-3">
                    {unread && (
                      <button type="button" className="accent" onClick={() => void markRead(it.id)}>
                        标记已读
                      </button>
                    )}
                    <button
                      type="button"
                      className="muted hover:underline"
                      onClick={() => void remove(it.id)}
                    >
                      删除
                    </button>
                  </span>
                </div>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}
