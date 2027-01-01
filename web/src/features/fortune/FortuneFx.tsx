import { useMemo } from 'react'
import type { CSSProperties } from 'react'

const FIREWORK_COLORS = ['#ff5d73', '#ffd166', '#6ee7b7', '#7dd3fc', '#c4b5fd', '#fca5a5']

/** 大吉：三簇绽放的烟花粒子 */
export function Fireworks() {
  const particles = useMemo(() => {
    const centers = [
      { x: 30, y: 34 },
      { x: 68, y: 28 },
      { x: 50, y: 52 },
    ]
    const out: CSSProperties[] = []
    centers.forEach((c, ci) => {
      for (let i = 0; i < 14; i++) {
        const angle = (i / 14) * Math.PI * 2
        const dist = 55 + Math.random() * 65
        out.push({
          left: `${c.x}%`,
          top: `${c.y}%`,
          width: '6px',
          height: '6px',
          background: FIREWORK_COLORS[(ci + i) % FIREWORK_COLORS.length],
          animationDelay: `${ci * 0.25 + Math.random() * 0.15}s`,
          ['--tx' as string]: `${Math.cos(angle) * dist}px`,
          ['--ty' as string]: `${Math.sin(angle) * dist}px`,
        } as CSSProperties)
      }
    })
    return out
  }, [])

  return (
    <div className="fx-overlay" aria-hidden>
      {particles.map((style, i) => (
        <span key={i} className="firework-particle" style={style} />
      ))}
    </div>
  )
}

/** 中吉：四处闪烁的星光 */
export function Stars() {
  const items = useMemo(() => {
    const out: CSSProperties[] = []
    for (let i = 0; i < 16; i++) {
      out.push({
        left: `${(i * 37) % 100}%`,
        top: `${(i * 53) % 100}%`,
        width: `${3 + (i % 3) * 2}px`,
        height: `${3 + (i % 3) * 2}px`,
        animationDelay: `${(i * 0.3) % 2}s`,
        animationDuration: `${1.6 + (i % 4) * 0.5}s`,
      } as CSSProperties)
    }
    return out
  }, [])

  return (
    <div className="fx-overlay" aria-hidden>
      {items.map((style, i) => (
        <span key={i} className="star-particle" style={style} />
      ))}
    </div>
  )
}

/** 小吉：轻盈飘落的花瓣 */
export function Petals() {
  const items = useMemo(() => {
    const out: CSSProperties[] = []
    for (let i = 0; i < 12; i++) {
      const size = 9 + (i % 3) * 4
      out.push({
        left: `${(i * 8.3) % 100}%`,
        width: `${size}px`,
        height: `${size}px`,
        animationDelay: `${(i * 0.5) % 4}s`,
        animationDuration: `${4.5 + (i % 4) * 1.1}s`,
        ['--drift' as string]: `${(i % 2 ? 1 : -1) * (10 + (i % 3) * 10)}px`,
      } as CSSProperties)
    }
    return out
  }, [])

  return (
    <div className="fx-overlay" aria-hidden>
      {items.map((style, i) => (
        <span key={i} className="petal-particle" style={style} />
      ))}
    </div>
  )
}

/** 吉：温暖的光点缓缓上浮 */
export function Motes() {
  const items = useMemo(() => {
    const out: CSSProperties[] = []
    for (let i = 0; i < 14; i++) {
      const size = 4 + (i % 3) * 3
      out.push({
        left: `${(i * 7.1) % 100}%`,
        width: `${size}px`,
        height: `${size}px`,
        animationDelay: `${(i * 0.4) % 3}s`,
        animationDuration: `${3.2 + (i % 4) * 0.8}s`,
        ['--drift' as string]: `${(i % 2 ? 1 : -1) * (8 + (i % 3) * 8)}px`,
      } as CSSProperties)
    }
    return out
  }, [])

  return (
    <div className="fx-overlay" aria-hidden>
      {items.map((style, i) => (
        <span key={i} className="mote-particle" style={style} />
      ))}
    </div>
  )
}

/** 平：几缕轻柔的微风掠过 */
export function Breeze() {
  const streaks = useMemo(() => {
    const out: CSSProperties[] = []
    for (let i = 0; i < 10; i++) {
      out.push({
        top: `${8 + i * 9}%`,
        width: `${30 + (i % 4) * 20}px`,
        animationDelay: `${(i * 0.35) % 2.5}s`,
        animationDuration: `${2.6 + (i % 3) * 0.6}s`,
        ['--dy' as string]: `${(i % 2 ? 1 : -1) * (6 + (i % 3) * 6)}px`,
      } as CSSProperties)
    }
    return out
  }, [])

  return (
    <div className="fx-overlay" aria-hidden>
      {streaks.map((style, i) => (
        <span key={i} className="breeze-streak" style={style} />
      ))}
    </div>
  )
}
