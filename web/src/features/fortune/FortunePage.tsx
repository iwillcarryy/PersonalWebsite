import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useTheme } from '../../theme/ThemeProvider'
import { SignIcon } from '../../components/SignIcon'
import { Fireworks, Breeze, Stars, Petals, Motes } from './FortuneFx'
import './fortune.css'

interface Topic {
  label: string
  text: string
}
interface Fortune {
  level: string
  emoji: string
  line: string
  topics: Topic[]
}

/** 去掉「末吉」，其余保留 */
const LEVELS = [
  { name: '大吉', emoji: '🌟' },
  { name: '中吉', emoji: '✨' },
  { name: '小吉', emoji: '🍀' },
  { name: '吉', emoji: '🌤️' },
  { name: '平', emoji: '☁️' },
]

/** 今日寄语库：鼓励、振奋，每次随机抽一句 */
const LINES = [
  '你已经比昨天更进步了一点点。',
  '别怕慢，怕的是停；你今天还在往前走。',
  '你担心的那件事，多半不会发生。',
  '把注意力放回自己身上，你一直做得很好。',
  '今天允许自己松弛，也值得被肯定。',
  '你身上有光，只是有时候自己忘了。',
  '再坚持一下，好消息就在拐角。',
  '你不需要完美，认真就已经够了。',
  '把小事做好，运气会自己找上门。',
  '今天也要好好吃饭、好好爱自己。',
  '你走的每一步，都算数。',
  '别急着证明什么，时间会替你说话。',
  '深呼吸，你比想象中更扛得住。',
  '今天，做自己的头号粉丝。',
]

/** 财运 / 爱情 / 考试 / 事业 的好话库，每次随机抽两块 */
const TOPIC_GROUPS: { label: string; items: string[] }[] = [
  {
    label: '财运',
    items: [
      '有笔小财会悄悄靠近，记得接住。',
      '花钱花在刀刃上，越理越有底气。',
      '适合盘一盘攒钱计划，越算越开心。',
      '一点小惊喜，也许就藏在今天的账单里。',
      '钱包今天对你格外温柔。',
    ],
  },
  {
    label: '爱情',
    items: [
      '有人在偷偷惦记着你。',
      '适合说一句走心的话。',
      '和在意的人，今天默契满分。',
      '一个微笑，也许就是故事的开头。',
      '被爱包围的一天，别忘了先爱自己。',
    ],
  },
  {
    label: '考试',
    items: [
      '脑子今天很灵光，难题也能拿下。',
      '临阵磨枪也有效，冲就完了。',
      '稳住节奏，结果会比你担心的好。',
      '今天的专注力超在线。',
      '会的都答对，不会的也别慌。',
    ],
  },
  {
    label: '事业',
    items: [
      '你的努力，今天会被看见。',
      '适合推进搁置已久的计划。',
      '会有人默默拉你一把。',
      '你的表达今天特别有说服力。',
      '一个小机会正在靠近，抓住它。',
    ],
  },
]

function rand<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]
}

/** 每次抽签现场随机生成 */
function randomFortune(): Fortune {
  const lv = rand(LEVELS)
  const pool = [...TOPIC_GROUPS].sort(() => Math.random() - 0.5).slice(0, 2)
  return {
    level: lv.name,
    emoji: lv.emoji,
    line: rand(LINES),
    topics: pool.map((g) => ({ label: g.label, text: rand(g.items) })),
  }
}

const STORE_KEY = 'pcw.fortune.v1'

function todayKey(): string {
  const d = new Date()
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`
}

/** 读取当天抽到的结果（跨天视为过期） */
function loadFortune(): Fortune | null {
  try {
    const raw = localStorage.getItem(STORE_KEY)
    if (!raw) return null
    const obj = JSON.parse(raw) as { date?: string; fortune?: Fortune }
    if (obj.date === todayKey() && obj.fortune) return obj.fortune
  } catch {
    /* ignore */
  }
  return null
}

function saveFortune(f: Fortune): void {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify({ date: todayKey(), fortune: f }))
  } catch {
    /* ignore */
  }
}

export default function FortunePage() {
  const { theme } = useTheme()
  const isMin = theme === 'minimal'
  const isTech = theme === 'tech'

  const dateKey = useMemo(() => {
    const d = new Date()
    return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`
  }, [])

  const [drawing, setDrawing] = useState(false)
  const [fortune, setFortune] = useState<Fortune | null>(() => loadFortune())

  function draw() {
    if (drawing) return
    setDrawing(true)
    window.setTimeout(() => {
      setDrawing(false)
      const next = randomFortune()
      setFortune(next)
      saveFortune(next)
    }, 900)
  }

  function redraw() {
    if (drawing) return
    setFortune(null)
    setDrawing(true)
    window.setTimeout(() => {
      setDrawing(false)
      const next = randomFortune()
      setFortune(next)
      saveFortune(next)
    }, 900)
  }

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
              今日运势
            </h1>
            <span className="min-kicker">Index / Fortune</span>
          </div>
        </div>
      ) : isTech ? (
        <div className="mb-6 flex items-center justify-between">
          <Link to="/" className="tech-online hover:underline">
            ← 返回
          </Link>
          <span className="mono text-sm" style={{ color: 'var(--accent)' }}>
            // FORTUNE_ENGINE
          </span>
        </div>
      ) : (
        <div className="mb-6 flex items-center">
          <Link to="/" className="muted text-sm hover:underline">
            ← 回到客厅
          </Link>
        </div>
      )}

      {/* 主体框架（按主题切换边框风格） */}
      <div className={`${isMin ? 'min-frame' : 'panel'} relative p-6 sm:p-8`}>
        {isTech && (
          <>
            <span className="tech-corner tech-corner--tl" />
            <span className="tech-corner tech-corner--tr" />
            <span className="tech-corner tech-corner--bl" />
            <span className="tech-corner tech-corner--br" />
          </>
        )}

        {fortune && fortune.level === '大吉' && <Fireworks />}
        {fortune && fortune.level === '中吉' && <Stars />}
        {fortune && fortune.level === '小吉' && <Petals />}
        {fortune && fortune.level === '吉' && <Motes />}
        {fortune && fortune.level === '平' && <Breeze />}

        {!fortune ? (
          <div
            className="flex flex-col items-center gap-6 py-10 text-center"
            style={{ position: 'relative', zIndex: 1 }}
          >
            {isTech ? (
              <span className="text-5xl">{drawing ? '···' : '>_'}</span>
            ) : (
              <span
                className={drawing ? 'fortune-sign-shake' : undefined}
                style={{ display: 'inline-block' }}
              >
                <SignIcon size={drawing ? 64 : 56} />
              </span>
            )}
            <p className="muted text-sm">{drawing ? '正在抽取今日之签…' : '静下心，抽一支今天的签'}</p>
            <button type="button" className="btn" onClick={draw} disabled={drawing}>
              {drawing ? '抽签中…' : '抽今日运势'}
            </button>
          </div>
        ) : isTech ? (
          <div
            className="mono space-y-2 py-4 text-sm sm:text-base"
            style={{ position: 'relative', zIndex: 1 }}
          >
            <p className="muted">&gt; fortune --today</p>
            <p style={{ color: 'var(--accent)' }}>DATE {dateKey}</p>
            <p>
              LEVEL{' '}
              <span style={{ color: 'var(--accent)', fontWeight: 700 }}>
                {fortune.emoji} {fortune.level}
              </span>
            </p>
            <p>LINE {fortune.line}</p>
            {fortune.topics.map((t) => (
              <p key={t.label}>
                {t.label} {t.text}
              </p>
            ))}
            <p className="muted">&gt; 今天就是这签，明天再来 _</p>
          </div>
        ) : (
          <div className="py-4 text-center" style={{ position: 'relative', zIndex: 1 }}>
            <p className="muted text-sm">{dateKey} · 今天的签</p>
            <div className="fortune-level my-3" style={{ fontSize: 'clamp(3rem,12vw,5rem)' }}>
              {fortune.emoji} {fortune.level}
            </div>
            {isMin && <span className="min-rule mx-auto my-4 block" style={{ width: '3rem' }} />}
            <p className="fortune-line text-lg">{fortune.line}</p>
            <div className="mt-6 space-y-1.5 text-sm">
              {fortune.topics.map((t) => (
                <p key={t.label}>
                  <span className="brand">{t.label} · </span>
                  {t.text}
                </p>
              ))}
            </div>
            <p className="muted mt-6 text-xs">明天再来抽一签 🌙</p>
          </div>
        )}

        {fortune && (
          <div className="mt-6 text-center" style={{ position: 'relative', zIndex: 1 }}>
            <button type="button" className="btn" onClick={redraw} disabled={drawing}>
              {drawing ? '抽签中…' : '再抽一次'}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
