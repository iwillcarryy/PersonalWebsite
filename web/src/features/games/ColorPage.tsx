import { useCallback, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import ShareBoard from './ShareBoard'
import { getBest, setBest } from './wall'

interface Puzzle {
  size: number
  base: string
  odd: string
  oddIndex: number
}

function makePuzzle(level: number, rng: () => number): Puzzle {
  const size = Math.min(2 + Math.floor(level / 4), 6)
  const hue = Math.floor(rng() * 360)
  const sat = 62
  const light = 55
  const diff = Math.max(5, 22 - level * 2)
  const sign = rng() > 0.5 ? 1 : -1
  const oddLight = Math.max(8, Math.min(92, light + sign * diff))
  const oddIndex = Math.floor(rng() * size * size)
  return {
    size,
    base: `hsl(${hue}, ${sat}%, ${light}%)`,
    odd: `hsl(${hue}, ${sat}%, ${oddLight}%)`,
    oddIndex,
  }
}

type Phase = 'idle' | 'playing' | 'done'

export default function ColorPage() {
  const [phase, setPhase] = useState<Phase>('idle')
  const [level, setLevel] = useState(0)
  const [puzzle, setPuzzle] = useState<Puzzle | null>(null)
  const rngRef = useRef<() => number>(Math.random)

  const start = useCallback(() => {
    rngRef.current = Math.random
    setLevel(0)
    setPuzzle(makePuzzle(0, rngRef.current))
    setPhase('playing')
  }, [])

  function pick(i: number) {
    if (phase !== 'playing' || !puzzle) return
    if (i === puzzle.oddIndex) {
      const next = level + 1
      setLevel(next)
      setPuzzle(makePuzzle(next, rngRef.current))
    } else {
      setPhase('done')
      setBest('color', level)
    }
  }

  const best = getBest('color')
  const cells = puzzle ? Array.from({ length: puzzle.size * puzzle.size }) : []

  return (
    <div className="mx-auto max-w-3xl px-5 pb-24 pt-24">
      <Link to="/games" className="muted text-sm hover:underline">
        ← 游戏厅
      </Link>
      <h1 className="brand mt-4 text-3xl">🎨 找不同色</h1>
      <div className="mt-2 flex items-center gap-3 text-sm">
        <span className="muted">最高关数：{best ?? '—'}</span>
        {phase === 'playing' && <span className="accent mono">第 {level + 1} 关</span>}
      </div>

      <div className="panel mt-4 p-5">
        {phase !== 'playing' && (
          <div className="mb-4 flex items-center gap-2 text-sm">
            <button type="button" className="btn ml-auto" onClick={start}>
              {phase === 'done' ? '再来一局' : '开始'}
            </button>
          </div>
        )}

        {puzzle && phase === 'playing' && (
          <div
            className="mx-auto grid gap-1"
            style={{ gridTemplateColumns: `repeat(${puzzle.size}, minmax(0, 1fr))`, maxWidth: `${puzzle.size * 64}px` }}
          >
            {cells.map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => pick(i)}
                className="aspect-square rounded"
                style={{ background: i === puzzle.oddIndex ? puzzle.odd : puzzle.base }}
                aria-label={`色块${i}`}
              />
            ))}
          </div>
        )}

        {phase === 'done' && (
          <p className="text-center text-lg">
            通过了 <span className="accent text-2xl">{level}</span> 关
            {best != null && level >= best && level > 0 && <span className="muted ml-2 text-sm">🎉 新纪录！</span>}
          </p>
        )}
      </div>

      <ShareBoard
        feature="color"
        score={phase === 'done' ? level : 0}
        showShare={phase === 'done'}
        format={(n) => `${n} 关`}
      />
    </div>
  )
}
