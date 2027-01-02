import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import AdminTitle from '../../components/AdminTitle'

interface Column {
  name: string
  type: string
  pk: boolean
}
interface TableMeta {
  name: string
  columns: Column[]
  count: number
}
type Row = Record<string, unknown>

const TOKEN_KEY = 'pcw.admin_token'

export default function DataAdminPage() {
  const [token, setToken] = useState(() => {
    try {
      return localStorage.getItem(TOKEN_KEY) ?? ''
    } catch {
      return ''
    }
  })
  const [tables, setTables] = useState<TableMeta[]>([])
  const [active, setActive] = useState('')
  const [columns, setColumns] = useState<Column[]>([])
  const [rows, setRows] = useState<Row[]>([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const hdr = { 'x-admin-token': token }

  async function fetchRows(table: string) {
    if (!table) return
    setLoading(true)
    setError('')
    try {
      const res = await fetch(`/api/admin/data/${table}?limit=200`, { headers: hdr })
      if (res.status === 401) {
        setError('口令不对，或未配置 ADMIN_TOKEN')
        setRows([])
        setColumns([])
        return
      }
      if (!res.ok) {
        setError(`加载失败（${res.status}）`)
        return
      }
      const data = (await res.json()) as { columns: Column[]; rows: Row[] }
      setColumns(data.columns)
      setRows(data.rows)
    } catch {
      setError('网络错误')
    } finally {
      setLoading(false)
    }
  }

  async function fetchTables() {
    setLoading(true)
    setError('')
    try {
      localStorage.setItem(TOKEN_KEY, token)
    } catch {
      /* ignore */
    }
    try {
      const res = await fetch('/api/admin/data/tables', { headers: hdr })
      if (res.status === 401) {
        setError('口令不对，或未配置 ADMIN_TOKEN')
        setTables([])
        return
      }
      if (!res.ok) {
        setError(`加载失败（${res.status}）`)
        return
      }
      const data = (await res.json()) as { tables: TableMeta[] }
      setTables(data.tables)
      const first = data.tables[0]?.name ?? ''
      setActive(first)
      await fetchRows(first)
    } catch {
      setError('网络错误')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void fetchTables()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function switchTable(name: string) {
    setActive(name)
    void fetchRows(name)
  }

  function editCell(idx: number, field: string, value: string) {
    setRows((prev) => prev.map((r, i) => (i === idx ? { ...r, [field]: value } : r)))
  }

  async function saveRow(idx: number) {
    const row = rows[idx]
    const payload: Row = {}
    for (const c of columns) {
      if (!c.pk) payload[c.name] = row[c.name]
    }
    const res = await fetch(`/api/admin/data/${active}/${row.id}`, {
      method: 'POST',
      headers: { ...hdr, 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }).catch(() => null)
    if (res && res.ok) {
      await fetchRows(active)
    }
  }

  async function deleteRow(idx: number) {
    const row = rows[idx]
    if (!window.confirm(`删除 ${active} #${row.id} 这条记录？`)) return
    await fetch(`/api/admin/data/${active}/${row.id}`, { method: 'DELETE', headers: hdr }).catch(() => {})
    setRows((prev) => prev.filter((_, i) => i !== idx))
  }

  const editableCols = columns.filter((c) => !c.pk)

  return (
    <div className="mx-auto max-w-3xl px-5 pb-24 pt-24">
      <AdminTitle section="数据管理" />

      <div className="mb-6 flex items-center justify-end gap-3">
        <Link to="/admin" className="muted text-sm hover:underline">
          ← 访问统计
        </Link>
        <Link to="/admin/features" className="accent text-sm hover:underline">
          功能管理 →
        </Link>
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
              if (e.key === 'Enter') void fetchTables()
            }}
          />
          <button type="button" className="btn" onClick={() => void fetchTables()} disabled={loading}>
            {loading ? '加载中…' : '连接'}
          </button>
        </div>
        {error && <p className="muted mt-3 text-sm">{error}</p>}
        {tables.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {tables.map((t) => (
              <button
                key={t.name}
                type="button"
                className={`chip ${active === t.name ? 'chip-active' : ''}`}
                onClick={() => switchTable(t.name)}
              >
                {t.name} · {t.count}
              </button>
            ))}
          </div>
        )}
      </div>

      {tables.length > 0 && (
        <div className="mt-4 space-y-3">
          {rows.length === 0 ? (
            <p className="muted text-sm">{loading ? '加载中…' : '这张表暂无数据'}</p>
          ) : (
            rows.map((row, idx) => (
              <div key={String(row.id)} className="panel p-4">
                <div className="mb-2 flex items-center justify-between text-xs">
                  <span className="mono muted">#{String(row.id)}</span>
                  <span className="flex gap-3">
                    <button type="button" className="accent" onClick={() => void saveRow(idx)}>
                      保存
                    </button>
                    <button type="button" className="muted hover:underline" onClick={() => void deleteRow(idx)}>
                      删除
                    </button>
                  </span>
                </div>
                <div className="grid gap-2 sm:grid-cols-2">
                  {editableCols.map((c) => {
                    const val = row[c.name] == null ? '' : String(row[c.name])
                    const long = c.name === 'content' || c.name === 'payload'
                    return (
                      <label key={c.name} className="text-xs">
                        <span className="muted">{c.name}</span>
                        {long ? (
                          <textarea
                            className="field mt-1 w-full"
                            rows={2}
                            value={val}
                            onChange={(e) => editCell(idx, c.name, e.target.value)}
                          />
                        ) : (
                          <input
                            className="field mt-1 w-full"
                            value={val}
                            onChange={(e) => editCell(idx, c.name, e.target.value)}
                          />
                        )}
                      </label>
                    )
                  })}
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  )
}
