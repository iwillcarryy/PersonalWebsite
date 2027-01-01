import { forwardRef, useImperativeHandle, useRef, useState } from 'react'
import type { Dish } from './types'

export interface WheelHandle {
  spin: () => void
}

const SIZE = 360
const C = SIZE / 2
const R = 158
const LABEL_R = 104
const SERIES = ['a', 'b', 'c', 'd'] as const

function polar(cx: number, cy: number, r: number, deg: number) {
  const a = (deg * Math.PI) / 180
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)] as const
}

const Wheel = forwardRef<WheelHandle, { dishes: Dish[]; onResult: (d: Dish) => void }>(
  ({ dishes, onResult }, ref) => {
    const [rotation, setRotation] = useState(0)
    const [spinning, setSpinning] = useState(false)
    const [active, setActive] = useState<number | null>(null)
    const timer = useRef<number | undefined>(undefined)

    const n = dishes.length
    const seg = 360 / Math.max(n, 1)

    function spin() {
      if (spinning || n < 2) return
      const idx = Math.floor(Math.random() * n)
      // 让第 idx 个扇区的中心转到正上方（指针处）
      const centerFromTop = idx * seg + seg / 2
      const target = (360 - centerFromTop) % 360
      const currentMod = ((rotation % 360) + 360) % 360
      let delta = target - currentMod
      if (delta < 0) delta += 360
      const newRotation = rotation + 360 * 5 + delta

      setActive(null)
      setSpinning(true)
      setRotation(newRotation)
      window.clearTimeout(timer.current)
      timer.current = window.setTimeout(() => {
        setSpinning(false)
        setActive(idx)
        onResult(dishes[idx])
      }, 4000)
    }

    useImperativeHandle(ref, () => ({ spin }))

    const labelFont = n <= 6 ? 15 : n <= 8 ? 13 : n <= 10 ? 11 : 9

    return (
      <div className="relative mx-auto w-full max-w-[360px]">
        {/* 指针（不随盘旋转） */}
        <svg
          className="absolute left-1/2 top-0 z-10 w-8 -translate-x-1/2"
          viewBox="0 0 32 34"
          aria-hidden
        >
          <path
            d="M16 34 L3 6 Q16 -4 29 6 Z"
            style={{ fill: 'var(--wheel-pointer)', stroke: 'var(--wheel-line)' }}
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
        </svg>

        {/* 转盘主体 */}
        <div
          className="aspect-square w-full"
          style={{
            transform: `rotate(${rotation}deg)`,
            transition: spinning ? 'transform 4s cubic-bezier(0.16, 1, 0.3, 1)' : 'none',
          }}
        >
          <svg viewBox={`0 0 ${SIZE} ${SIZE}`} className="h-full w-full">
            <circle
              cx={C}
              cy={C}
              r={R + 6}
              style={{ fill: 'var(--wheel-ring)', stroke: 'var(--wheel-line)' }}
              strokeWidth="3"
            />
            {dishes.map((d, i) => {
              const start = -90 + i * seg
              const end = -90 + (i + 1) * seg
              const [sx, sy] = polar(C, C, R, start)
              const [ex, ey] = polar(C, C, R, end)
              const large = seg > 180 ? 1 : 0
              const fill =
                active === i ? 'var(--wheel-active)' : `var(--wheel-${SERIES[i % SERIES.length]})`
              const path = `M ${C} ${C} L ${sx} ${sy} A ${R} ${R} 0 ${large} 1 ${ex} ${ey} Z`
              const mid = -90 + i * seg + seg / 2
              const [lx, ly] = polar(C, C, LABEL_R, mid)
              const midNorm = ((mid % 360) + 360) % 360
              let rot = mid + 90
              if (midNorm > 90 && midNorm < 270) rot += 180
              return (
                <g key={d.id}>
                  <path
                    d={path}
                    style={{ fill, stroke: 'var(--wheel-line)' }}
                    strokeWidth={active === i ? 3 : 1.5}
                    strokeLinejoin="round"
                  />
                  <text
                    x={lx}
                    y={ly}
                    fontSize={labelFont}
                    fontWeight={700}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    style={{ fill: 'var(--wheel-text)' }}
                    transform={`rotate(${rot} ${lx} ${ly})`}
                  >
                    {d.name}
                  </text>
                </g>
              )
            })}
          </svg>
        </div>

        {/* 中心按钮 */}
        <button
          type="button"
          onClick={spin}
          disabled={spinning || n < 2}
          aria-label="转一下"
          className="wheel-btn absolute left-1/2 top-1/2 z-20 flex h-[22%] w-[22%] -translate-x-1/2 -translate-y-1/2 items-center justify-center text-lg sm:text-xl"
        >
          {spinning ? '…' : '转'}
        </button>
      </div>
    )
  },
)

Wheel.displayName = 'Wheel'
export default Wheel
