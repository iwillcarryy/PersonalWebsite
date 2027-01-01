import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useTheme } from '../../theme/ThemeProvider'
import Wheel, { type WheelHandle } from './Wheel'
import { useMenuStore } from './useMenuStore'
import { SLOTS, defaultSlotByNow } from './rouletteData'
import type { Dish, MealSlot } from './types'

// "就吃这个"之后显示的活泼庆祝语（随机抽一句，带入菜名）
const CELEBRATIONS: ((name: string) => string)[] = [
  (n) => `那就去好好享受「${n}」吧，记得细嚼慢咽～`,
  (n) => `好眼光！「${n}」这就给你安排上 🍽️`,
  (n) => `决定了！祝你和「${n}」有个美好的一餐 ✨`,
  (n) => `去吧去吧，「${n}」不会让你失望的 😋`,
  (n) => `「${n}」已经听到你的召唤啦，开动吧！`,
]

export default function RoulettePage() {
  const { theme } = useTheme()
  const { store, addDish, removeDish, resetSlot, pushHistory } = useMenuStore()
  const [slot, setSlot] = useState<MealSlot>(() => defaultSlotByNow())
  const [result, setResult] = useState<Dish | null>(null)
  const [celebrate, setCelebrate] = useState<{ name: string; line: string } | null>(null)
  const [manageOpen, setManageOpen] = useState(false)
  const [draft, setDraft] = useState('')
  const wheelRef = useRef<WheelHandle>(null)

  const dishes = store.dishes[slot]
  const slotMeta = SLOTS.find((s) => s.id === slot)!

  function handleResult(d: Dish) {
    setResult(d)
  }

  function confirm() {
    if (!result) return
    pushHistory(slot, result.name)
    const line = CELEBRATIONS[Math.floor(Math.random() * CELEBRATIONS.length)](result.name)
    setCelebrate({ name: result.name, line })
    setResult(null)
  }

  function respin() {
    setResult(null)
    window.setTimeout(() => wheelRef.current?.spin(), 60)
  }

  function addCurrent() {
    if (!draft.trim()) return
    addDish(slot, draft)
    setDraft('')
  }

  const isMin = theme === 'minimal'
  const isTech = theme === 'tech'

  return (
    <div className="mx-auto max-w-3xl px-5 pb-24 pt-24">
      {/* 顶部标题区（按主题切换） */}
      {isMin ? (
        <div className="mb-6">
          <Link to="/" className="min-kicker hover:underline">
            ← x的客厅
          </Link>
          <div className="mt-2 flex items-baseline justify-between border-b border-[color:var(--border)] pb-2">
            <h1 className="min-hero__title" style={{ fontSize: 'clamp(1.6rem,4vw,2.6rem)' }}>
              今天吃什么
            </h1>
            <span className="min-kicker">Index / Roulette</span>
          </div>
        </div>
      ) : isTech ? (
        <div className="mb-6 flex items-center justify-between">
          <Link to="/" className="tech-online hover:underline">
            ← 返回
          </Link>
          <span className="mono text-sm" style={{ color: 'var(--accent)' }}>
            // DECISION_ENGINE
          </span>
        </div>
      ) : (
        <div className="mb-6 flex items-center justify-between">
          <Link to="/" className="muted text-sm hover:underline">
            ← 回到客厅
          </Link>
          <span className="brand text-lg">🍜 今天吃什么</span>
        </div>
      )}

      {/* 时段切换 */}
      <div className="mb-6 flex flex-wrap gap-2">
        {SLOTS.map((s) => {
          const on = s.id === slot
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => {
                setSlot(s.id)
                setResult(null)
              }}
              className={`chip ${on ? 'chip-active' : ''}`}
            >
              {s.emoji} {s.label}
            </button>
          )
        })}
      </div>

      {/* 转盘 */}
      <div className={`${isMin ? 'min-frame' : 'panel'} relative mx-auto p-6 sm:p-8`}>
        {isTech && (
          <>
            <span className="tech-corner tech-corner--tl" />
            <span className="tech-corner tech-corner--tr" />
            <span className="tech-corner tech-corner--bl" />
            <span className="tech-corner tech-corner--br" />
          </>
        )}
        <Wheel key={slot} ref={wheelRef} dishes={dishes} onResult={handleResult} />
        <p className="muted mt-4 text-center text-sm">
          {dishes.length < 2
            ? '至少要有两个选项才能转，去下面加点吧～'
            : `「${slotMeta.label}」题库共 ${dishes.length} 项`}
        </p>
      </div>

      {/* 菜单管理 */}
      <div className="mt-8">
        <button
          type="button"
          onClick={() => setManageOpen((v) => !v)}
          className="text-sm font-bold hover:underline"
        >
          {manageOpen ? '收起菜单管理 ▲' : '管理这个时段的菜单 ▼'}
        </button>
        {manageOpen && (
          <div className="panel-soft mt-3 p-5">
            <div className="flex gap-2">
              <input
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') addCurrent()
                }}
                placeholder="加一道想吃的…"
                className="field flex-1"
              />
              <button type="button" className="btn" onClick={addCurrent}>
                加上
              </button>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {dishes.map((d) => (
                <span key={d.id} className="tag px-3 py-1 text-sm">
                  {d.name}
                  <button
                    type="button"
                    onClick={() => removeDish(slot, d.id)}
                    className="muted hover:opacity-70"
                    aria-label="删除"
                  >
                    ✕
                  </button>
                </span>
              ))}
            </div>
            <button
              type="button"
              onClick={() => resetSlot(slot)}
              className="muted mt-4 text-xs hover:underline"
            >
              恢复这个时段的默认菜单
            </button>
          </div>
        )}
      </div>

      {/* 最近决定 */}
      {store.history.length > 0 && (
        <div className="mt-10">
          <h3 className="section-title mb-3 text-lg">最近决定了…</h3>
          <ul className="space-y-1.5">
            {store.history.slice(0, 6).map((h) => (
              <li key={h.id} className="flex items-center gap-2 text-sm">
                <span>{SLOTS.find((s) => s.id === h.slot)?.emoji}</span>
                <span className="font-medium">{h.name}</span>
                <span className="muted text-xs">
                  {new Date(h.at).toLocaleString('zh-CN', {
                    month: 'numeric',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* 庆祝提示：选了"就吃这个"之后 */}
      {celebrate && (
        <div
          className="dialog-backdrop fixed inset-0 z-50 flex items-center justify-center p-5"
          onClick={() => setCelebrate(null)}
        >
          <div
            className="dialog w-full max-w-sm p-7 text-center"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="text-4xl">🎉</p>
            <p className="muted mt-2 text-sm">{celebrate.name}</p>
            <p className="section-title my-3 text-xl leading-relaxed">{celebrate.line}</p>
            <button type="button" className="btn mt-3" onClick={() => setCelebrate(null)}>
              好嘞，开动！
            </button>
          </div>
        </div>
      )}

      {/* 抽中确认弹窗 */}
      {result && (
        <div
          className="dialog-backdrop fixed inset-0 z-50 flex items-center justify-center p-5"
          onClick={() => setResult(null)}
        >
          <div className="dialog w-full max-w-sm p-7 text-center" onClick={(e) => e.stopPropagation()}>
            <p className="muted text-sm">{slotMeta.emoji} 今天就吃</p>
            <p className="section-title my-3 text-3xl">{result.name}</p>
            <div className="mt-5 flex justify-center gap-3">
              <button type="button" className="btn" onClick={confirm}>
                就吃这个 ✓
              </button>
              <button type="button" className="btn" onClick={respin}>
                再转一次 🔄
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
