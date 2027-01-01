import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useTheme } from '../../theme/ThemeProvider'
import {
  fetchLeaderboard,
  submitScore,
  withdrawScore,
  type Leaderboard,
} from './wallApi'

type Phase = 'idle' | 'waiting' | 'ready' | 'early' | 'done'

const ROUNDS = 5
const BEST_KEY = 'pcw.reaction.best'
const SHARE_KEY = 'pcw.reaction.share'

interface Share {
  id: number
  ms: number
}

function rating(avg: number): { label: string; emoji: string } {
  if (avg < 180) return { label: '闪电手速', emoji: '🚀' }
  if (avg < 240) return { label: '相当敏捷', emoji: '⚡' }
  if (avg < 310) return { label: '正常水平', emoji: '👍' }
  if (avg < 400) return { label: '稳扎稳打', emoji: '🐢' }
  return { label: '慢热选手', emoji: '🌱' }
}

/** 稳定的浏览器标识（localStorage），用于"同一人"去重，跨网络也一致 */
function getClientId(): string {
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

export default function ReactionPage() {
  const { theme } = useTheme()
  const isMin = theme === 'minimal'
  const isTech = theme === 'tech'

  const [phase, setPhase] = useState<Phase>('idle')
  const [times, setTimes] = useState<number[]>([])
  const [avg, setAvg] = useState<number | null>(null)
  const [best, setBest] = useState<number | null>(null)
  const timerRef = useRef<number | null>(null)
  const readyAtRef = useRef(0)

  // 上墙相关
  const [share, setShare] = useState<Share | null>(null)
  const [nickname, setNickname] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [shareError, setShareError] = useState('')
  const [board, setBoard] = useState<Leaderboard | null>(null)

  async function refreshBoard(ms?: number) {
    const b = await fetchLeaderboard(ms)
    setBoard(b)
  }

  useEffect(() => {
    try {
      const rawBest = localStorage.getItem(BEST_KEY)
      if (rawBest) setBest(Number(rawBest))
      const rawShare = localStorage.getItem(SHARE_KEY)
      if (rawShare) setShare(JSON.parse(rawShare) as Share)
    } catch {
      /* 忽略读取失败 */
    }
    refreshBoard()
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function scheduleNext() {
    setPhase('waiting')
    if (timerRef.current) window.clearTimeout(timerRef.current)
    const delay = 900 + Math.random() * 2600
    timerRef.current = window.setTimeout(() => {
      readyAtRef.current = performance.now()
      setPhase('ready')
    }, delay)
  }

  function start() {
    setTimes([])
    setAvg(null)
    setShareError('')
    scheduleNext()
  }

  function handleStage() {
    if (phase === 'idle' || phase === 'done') {
      start()
      return
    }
    if (phase === 'early') {
      scheduleNext()
      return
    }
    if (phase === 'waiting') {
      if (timerRef.current) window.clearTimeout(timerRef.current)
      setPhase('early')
      return
    }
    if (phase === 'ready') {
      const t = Math.round(performance.now() - readyAtRef.current)
      const next = [...times, t]
      if (next.length >= ROUNDS) {
        const a = Math.round(next.reduce((s, v) => s + v, 0) / next.length)
        setTimes(next)
        setAvg(a)
        setPhase('done')
        setBest((b) => {
          const nb = b === null || a < b ? a : b
          try {
            localStorage.setItem(BEST_KEY, String(nb))
          } catch {
            /* 忽略写入失败 */
          }
          return nb
        })
        void refreshBoard(a)
      } else {
        setTimes(next)
        scheduleNext()
      }
    }
  }

  async function doShare() {
    if (avg === null || submitting) return
    setSubmitting(true)
    setShareError('')
    const r = await submitScore(avg, nickname.trim() || undefined, getClientId())
    setSubmitting(false)
    if (r.ok && r.id) {
      const effective = typeof r.score === 'number' ? r.score : avg
      const s = { id: r.id, ms: effective }
      setShare(s)
      try {
        localStorage.setItem(SHARE_KEY, JSON.stringify(s))
      } catch {
        /* 忽略写入失败 */
      }
      setShareError(
        r.best === false ? `榜上已保留你更好的成绩 ${effective}ms，本次未覆盖` : '',
      )
      await refreshBoard(effective)
    } else {
      setShareError(r.error || '上墙失败，稍后再试')
    }
  }

  async function doWithdraw() {
    if (!share) return
    const r = await withdrawScore(share.id)
    if (r.ok) {
      setShare(null)
      try {
        localStorage.removeItem(SHARE_KEY)
      } catch {
        /* 忽略 */
      }
      await refreshBoard(avg ?? undefined)
    } else {
      setShareError('撤回失败，可能已过期')
    }
  }

  const stageClass = `reaction-stage ${phase === 'ready' ? 'is-ready' : ''} ${
    phase === 'waiting' ? 'is-waiting' : ''
  }`

  const roundNo = Math.min(times.length + 1, ROUNDS)
  const sharedThisResult = share !== null && avg !== null && share.ms === avg

  return (
    <div className="mx-auto max-w-2xl px-5 pb-24 pt-24">
      {/* 顶部标题区（按主题切换） */}
      {isMin ? (
        <div className="mb-6">
          <Link to="/" className="min-kicker hover:underline">
            ← x的客厅
          </Link>
          <div className="mt-2 flex items-baseline justify-between border-b border-[color:var(--border)] pb-2">
            <h1 className="min-hero__title" style={{ fontSize: 'clamp(1.6rem,4vw,2.6rem)' }}>
              反应力测试
            </h1>
            <span className="min-kicker">Index / Reaction</span>
          </div>
        </div>
      ) : isTech ? (
        <div className="mb-6 flex items-center justify-between">
          <Link to="/" className="tech-online hover:underline">
            ← 返回
          </Link>
          <span className="mono text-sm" style={{ color: 'var(--accent)' }}>
            // REFLEX_TEST
          </span>
        </div>
      ) : (
        <div className="mb-6 flex items-center justify-between">
          <Link to="/" className="muted text-sm hover:underline">
            ← 回到客厅
          </Link>
          <span className="brand text-lg">⚡ 反应力测试</span>
        </div>
      )}

      {/* 主体框架 */}
      <div className={`${isMin ? 'min-frame' : 'panel'} relative p-2`}>
        {isTech && (
          <>
            <span className="tech-corner tech-corner--tl" />
            <span className="tech-corner tech-corner--tr" />
            <span className="tech-corner tech-corner--bl" />
            <span className="tech-corner tech-corner--br" />
          </>
        )}

        <div
          className={stageClass}
          onClick={handleStage}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault()
              handleStage()
            }
          }}
        >
          {phase === 'idle' && (
            <div>
              <div className="reaction-big">⏱️ 准备好了吗？</div>
              <p className="muted mt-3 text-sm">点一下开始 · 背景变绿就立刻再点 · 共 {ROUNDS} 次</p>
            </div>
          )}

          {phase === 'waiting' && (
            <div>
              <div className="reaction-big">等待变绿…</div>
              <p className="muted mt-3 text-sm">
                第 {roundNo} / {ROUNDS} 次 · 别抢跑
              </p>
            </div>
          )}

          {phase === 'ready' && (
            <div>
              <div className="reaction-big">现在就点！</div>
              <p className="mt-3 text-sm">
                第 {roundNo} / {ROUNDS} 次
              </p>
            </div>
          )}

          {phase === 'early' && (
            <div>
              <div className="reaction-big">抢跑啦！👀</div>
              <p className="muted mt-3 text-sm">点一下重来这一下</p>
            </div>
          )}

          {phase === 'done' && avg !== null && (
            <div>
              <p className="muted text-sm">平均反应</p>
              <div className="reaction-big my-2">
                {avg}
                <span className="text-xl"> ms</span>
              </div>
              <p style={{ color: 'var(--accent)', fontWeight: 700 }}>
                {rating(avg).emoji} {rating(avg).label}
              </p>
              <p className="muted mt-3 text-xs">
                各次：{times.map((t) => `${t}ms`).join(' · ')}
              </p>
              <p className="muted mt-1 text-xs">点一下再来一局</p>
            </div>
          )}
        </div>
      </div>

      {/* 上墙条：只有测完才会出现 */}
      {phase === 'done' && avg !== null && (
        <div className="mt-4 flex flex-wrap items-center gap-2 text-sm">
          {sharedThisResult && share ? (
            <span className="muted">
              已上今日榜 ·{' '}
              <button type="button" className="accent hover:underline" onClick={doWithdraw}>
                撤回
              </button>
            </span>
          ) : (
            <>
              <span>要把成绩放上今日榜吗？</span>
              <input
                className="field"
                style={{ padding: '0.35rem 0.6rem', fontSize: '0.9rem', maxWidth: '9rem' }}
                placeholder="昵称(可不填=匿名)"
                maxLength={16}
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
              />
              <button type="button" className="btn" onClick={doShare} disabled={submitting}>
                {submitting ? '上墙中…' : nickname.trim() ? '用昵称上榜' : '匿名上榜'}
              </button>
            </>
          )}
          {shareError && <span className="muted">{shareError}</span>}
        </div>
      )}

      {/* 最佳成绩 */}
      <div className="mt-3 flex items-center justify-between text-sm">
        <span className="muted">
          {best !== null ? `你的最佳平均：${best} ms` : '还没有历史最佳，来一局试试'}
        </span>
      </div>

      {/* 今日排行榜 */}
      <section className="mt-8">
        <div className="flex items-baseline justify-between border-b border-[color:var(--border)] pb-2">
          <h3 className="section-title text-lg">今日排行榜</h3>
          <span className="muted text-sm">共 {board?.total ?? 0} 人</span>
        </div>

        {board && board.top.length > 0 ? (
          <ul className="wall-list">
            {board.top.map((e, i) => (
              <li key={e.id} className={`wall-row ${share && e.id === share.id ? 'is-me' : ''}`}>
                <span className="wall-rank">{i + 1}</span>
                <span>
                  {e.nickname ?? '匿名'}
                  {share && e.id === share.id ? ' · 你' : ''}
                </span>
                <span className="wall-ms">{e.score} ms</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="muted mt-3 text-sm">今天还没人上榜，来当第一个？</p>
        )}

        {board && board.rank != null && avg != null && (
          <p className="muted mt-3 text-sm">
            你今天排第 {board.rank} · 击败了 {board.beatPercent}% 的人
          </p>
        )}
      </section>
    </div>
  )
}
