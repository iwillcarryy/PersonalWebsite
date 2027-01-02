import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import ShareBoard from './ShareBoard'
import { getBest, setBest } from './wall'

type Phase = 'idle' | 'show' | 'input' | 'done'

function makeDigits(len: number, rng: () => number): string {
  return Array.from({ length: len }, () => Math.floor(rng() * 10)).join('')
}

export default function MemoryPage() {
  const [phase, setPhase] = useState<Phase>('idle')
  const [length, setLength] = useState(3)
  const [digits, setDigits] = useState('')
  const [input, setInput] = useState('')
  const [achieved, setAchieved] = useState(0)
  const [wrong, setWrong] = useState(false)
  const rngRef = useRef<() => number>(Math.random)
  const timerRef = useRef<number | null>(null)

  useEffect(
    () => () => {
      if (timerRef.current) window.clearTimeout(timerRef.current)
    },
    [],
  )

  const nextRound = useCallback((len: number) => {
    setLength(len)
    setDigits(makeDigits(len, rngRef.current))
    setInput('')
    setWrong(false)
    setPhase('show')
    if (timerRef.current) window.clearTimeout(timerRef.current)
    timerRef.current = window.setTimeout(() => setPhase('input'), 600 + len * 180)
  }, [])

  const start = useCallback(() => {
    rngRef.current = Math.random
    setAchieved(0)
    nextRound(3)
  }, [nextRound])

  function submit() {
    if (phase !== 'input') return
    if (input.trim() === digits) {
      const next = length + 1
      setAchieved(length)
      nextRound(next)
    } else {
      setWrong(true)
      setPhase('done')
      setBest('memory', achieved)
    }
  }

  const best = getBest('memory')

  return (
    <div className="mx-auto max-w-3xl px-5 pb-24 pt-24">
      <Link to="/games" className="muted text-sm hover:underline">
        ← 游戏厅
      </Link>
      <h1 className="brand mt-4 text-3xl">🔢 数字记忆</h1>
      <div className="mt-2 flex items-center gap-3 text-sm">
        <span className="muted">最好成绩：{best != null ? `${best} 位` : '—'}</span>
        {phase !== 'idle' && phase !== 'done' && <span className="accent mono">第 {length} 位</span>}
      </div>

      <div className="panel mt-4 p-5">
        {phase === 'idle' && (
          <div className="flex items-center gap-2 text-sm">
            <button type="button" className="btn ml-auto" onClick={start}>
              开始
            </button>
          </div>
        )}

        {phase === 'show' && (
          <div className="py-8 text-center">
            <p className="muted mb-2 text-sm">记住这串数字</p>
            <p className="mono text-4xl tracking-widest">{digits}</p>
          </div>
        )}

        {phase === 'input' && (
          <div className="py-4">
            <p className="muted mb-2 text-sm">复述刚才的数字</p>
            <div className="flex flex-wrap items-center gap-2">
              <input
                className="field mono flex-1"
                style={{ minWidth: '10rem', letterSpacing: '0.2em' }}
                value={input}
                inputMode="numeric"
                autoFocus
                onChange={(e) => setInput(e.target.value.replace(/\D/g, ''))}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') submit()
                }}
              />
              <button type="button" className="btn" onClick={submit}>
                提交
              </button>
            </div>
          </div>
        )}

        {phase === 'done' && (
          <div className="py-4 text-center">
            <p className="text-lg">
              记住了 <span className="accent text-2xl">{achieved}</span> 位
              {best != null && achieved >= best && achieved > 0 && <span className="muted ml-2 text-sm">🎉 新纪录！</span>}
            </p>
            {wrong && <p className="muted mt-1 text-sm">正确答案是 {digits}</p>}
            <button type="button" className="btn mt-3" onClick={start}>
              再来一局
            </button>
          </div>
        )}
      </div>

      <ShareBoard
        feature="memory"
        score={phase === 'done' ? achieved : 0}
        showShare={phase === 'done'}
        format={(n) => `${n} 位`}
      />
    </div>
  )
}
