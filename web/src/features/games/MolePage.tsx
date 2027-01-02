import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import ShareBoard from './ShareBoard'
import { getBest, setBest } from './wall'

const HOLES = 16
const DURATION = 30

type Phase = 'idle' | 'playing' | 'done'

export default function MolePage() {
  const [phase, setPhase] = useState<Phase>('idle')
  const [active, setActive] = useState(-1)
  const [score, setScore] = useState(0)
  const [timeLeft, setTimeLeft] = useState(DURATION)
  const rngRef = useRef<() => number>(Math.random)
  const hitRef = useRef(0)
  const tickRef = useRef<number | null>(null)
  const spawnRef = useRef<number | null>(null)

  const clearTimers = useCallback(() => {
    if (tickRef.current) window.clearInterval(tickRef.current)
    if (spawnRef.current) window.clearInterval(spawnRef.current)
    tickRef.current = null
    spawnRef.current = null
  }, [])

  useEffect(() => clearTimers, [clearTimers])

  const start = useCallback(() => {
    clearTimers()
    rngRef.current = Math.random
    hitRef.current = 0
    setScore(0)
    setTimeLeft(DURATION)
    setActive(-1)
    setPhase('playing')
    tickRef.current = window.setInterval(() => setTimeLeft((t) => t - 1), 1000)
    spawnRef.current = window.setInterval(() => setActive(Math.floor(rngRef.current() * HOLES)), 720)
  }, [clearTimers])

  useEffect(() => {
    if (phase === 'playing' && timeLeft <= 0) {
      clearTimers()
      setActive(-1)
      setPhase('done')
      setBest('mole', hitRef.current)
    }
  }, [timeLeft, phase, clearTimers])

  function hit(i: number) {
    if (phase !== 'playing' || i !== active) return
    hitRef.current += 1
    setScore(hitRef.current)
    setActive(-1)
  }

  const best = getBest('mole')

  return (
    <div className="mx-auto max-w-3xl px-5 pb-24 pt-24">
      <Link to="/games" className="muted text-sm hover:underline">
        ← 游戏厅
      </Link>
      <h1 className="brand mt-4 text-3xl">🐹 打地鼠</h1>
      <div className="mt-2 flex items-center gap-3 text-sm">
        <span className="muted">最高分：{best ?? '—'}</span>
        {phase === 'playing' && <span className="accent mono">⏱ {timeLeft}s · 得分 {score}</span>}
      </div>

      <div className="panel mt-4 p-5">
        {phase !== 'playing' && (
          <div className="mb-4 flex items-center gap-2 text-sm">
            <button type="button" className="btn ml-auto" onClick={start}>
              {phase === 'done' ? '再来一局' : '开始（30 秒）'}
            </button>
          </div>
        )}

        <div className="grid grid-cols-4 gap-2">
          {Array.from({ length: HOLES }).map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => hit(i)}
              className="aspect-square rounded-lg text-2xl transition"
              style={{
                background: i === active ? 'var(--accent)' : 'var(--surface-2, rgba(0,0,0,0.04))',
                border: '1px solid var(--border)',
                transform: i === active ? 'scale(0.96)' : 'none',
              }}
              aria-label={i === active ? '地鼠' : '空'}
            >
              {i === active ? '🐹' : ''}
            </button>
          ))}
        </div>

        {phase === 'done' && (
          <p className="mt-4 text-center text-lg">
            本局得分 <span className="accent text-2xl">{score}</span>
            {best != null && score >= best && score > 0 && <span className="muted ml-2 text-sm">🎉 新纪录！</span>}
          </p>
        )}
      </div>

      <ShareBoard
        feature="mole"
        score={phase === 'done' ? score : 0}
        showShare={phase === 'done'}
        format={(n) => `${n} 分`}
      />
    </div>
  )
}
