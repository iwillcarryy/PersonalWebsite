import { useCallback, useEffect, useState } from 'react'
import { fetchLeaderboard, submitScore, withdrawScore, type Leaderboard } from './wall'

interface Props {
  feature: string
  score: number
  /** 是否显示"上榜"入口（通常本局结束后才 true）；排行榜永远常驻显示 */
  showShare?: boolean
  format?: (n: number) => string
}

/** 通用「上榜 + 今日排行榜」组件，供所有小游戏复用。排行榜常驻，刷新后仍在。 */
export default function ShareBoard({ feature, score, showShare = true, format }: Props) {
  const [board, setBoard] = useState<Leaderboard>({ ok: false, total: 0, top: [] })
  const [nick, setNick] = useState('')
  const [submittedId, setSubmittedId] = useState<number | null>(() => {
    try {
      const v = localStorage.getItem(`pcw.share.${feature}`)
      return v ? Number(v) : null
    } catch {
      return null
    }
  })
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)
  const fmt = format ?? ((n: number) => String(n))

  const load = useCallback(async () => {
    setBoard(await fetchLeaderboard(feature, score > 0 ? score : undefined))
  }, [feature, score])

  useEffect(() => {
    void load()
  }, [load])

  async function share() {
    setBusy(true)
    setMsg('')
    const r = await submitScore(feature, score, nick)
    setBusy(false)
    if (!r.ok) {
      setMsg(r.error || '提交失败')
      return
    }
    if (r.id) {
      try {
        localStorage.setItem(`pcw.share.${feature}`, String(r.id))
      } catch {
        /* ignore */
      }
      setSubmittedId(r.id)
    }
    setMsg(r.best === false ? `已保留你更好的成绩（${fmt(r.score ?? score)}）` : '上榜成功！')
    await load()
  }

  async function undo() {
    if (!submittedId) return
    setBusy(true)
    await withdrawScore(feature, submittedId)
    try {
      localStorage.removeItem(`pcw.share.${feature}`)
    } catch {
      /* ignore */
    }
    setSubmittedId(null)
    setBusy(false)
    setMsg('已撤回')
    await load()
  }

  return (
    <div className="panel mt-6 p-5">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="section-title text-lg">今日排行榜</h3>
        <span className="muted text-xs">共 {board.total} 人</span>
      </div>

      {submittedId != null && (
        <div className="mb-2 flex items-center gap-3 text-sm">
          <span className="accent">已上今日榜</span>
          <button type="button" className="muted hover:underline" onClick={() => void undo()} disabled={busy}>
            撤回
          </button>
        </div>
      )}

      {showShare ? (
        <div className="mb-3 flex flex-wrap items-center gap-2 text-sm">
          <input
            className="field"
            style={{ maxWidth: '12rem' }}
            placeholder="留个昵称（留空匿名）"
            value={nick}
            maxLength={16}
            onChange={(e) => setNick(e.target.value)}
          />
          <button type="button" className="btn" onClick={() => void share()} disabled={busy}>
            上榜
          </button>
          {msg && <span className="muted text-xs">{msg}</span>}
        </div>
      ) : (
        !submittedId && <p className="muted mb-3 text-xs">玩一局后就可以上榜啦</p>
      )}

      {showShare && board.rank != null && (
        <p className="accent mb-2 text-xs">
          你排第 {board.rank} 名，击败了 {board.beatPercent}% 的人
        </p>
      )}

      {board.top.length === 0 ? (
        <p className="muted text-sm">今天还没人上榜，来抢第一吧</p>
      ) : (
        <ol className="space-y-1 text-sm">
          {board.top.map((e, i) => (
            <li key={e.id} className="flex items-center justify-between">
              <span className="truncate">
                <span className="mono muted mr-2">{i + 1}</span>
                {e.nickname || '匿名'}
              </span>
              <span className="mono">{fmt(e.score)}</span>
            </li>
          ))}
        </ol>
      )}
    </div>
  )
}
