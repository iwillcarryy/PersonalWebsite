import { Link } from 'react-router-dom'
import { getBest } from './wall'
import { STORIES, collectedCount } from '../stories/registry'
import { useFlags } from '../flags/context'

interface GameDef {
  id: string
  title: string
  emoji: string
  path: string
  desc: string
  unit: string
  lower?: boolean
}

const GAMES: GameDef[] = [
  { id: 'reaction', title: '反应力测试', emoji: '⚡', path: '/reaction', desc: '变绿就点，测测你的手速。', unit: 'ms', lower: true },
  { id: 'mole', title: '打地鼠', emoji: '🐹', path: '/games/mole', desc: '30 秒内点冒头的地鼠。', unit: '分' },
  { id: 'color', title: '找不同色', emoji: '🎨', path: '/games/color', desc: '找出颜色略偏的那一块。', unit: '关' },
  { id: 'memory', title: '数字记忆', emoji: '🔢', path: '/games/memory', desc: '记住一闪而过的数字。', unit: '位' },
]

function bestOf(id: string): number | null {
  if (id === 'reaction') {
    try {
      const v = localStorage.getItem('pcw.reaction.best')
      return v == null ? null : Number(v)
    } catch {
      return null
    }
  }
  return getBest(id)
}

export default function GamesHub() {
  const { isOpen } = useFlags()
  const totalEndings = STORIES.reduce((sum, s) => sum + s.endings.length, 0)
  const gotEndings = STORIES.reduce((sum, s) => sum + collectedCount(s.id), 0)

  return (
    <div className="mx-auto max-w-3xl px-5 pb-24 pt-24">
      <Link to="/" className="muted text-sm hover:underline">
        ← x的客厅
      </Link>
      <h1 className="brand mt-4 text-3xl">🎮 游戏厅</h1>
      <p className="muted mt-2 text-sm">小游戏拼手速，剧情馆拼选择。</p>

      <h2 className="section-title mt-8 text-xl">🕹️ 小游戏</h2>
      <p className="muted mt-1 text-sm">成绩可以上今日榜。</p>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        {GAMES.map((g) => {
          const open = isOpen(g.id)
          const best = bestOf(g.id)
          const body = (
            <>
              <div className="flex items-center justify-between">
                <span className="text-2xl">{g.emoji}</span>
                <span className="chip">{open ? (best != null ? `最佳 ${best}${g.unit}` : '未挑战') : '已关闭'}</span>
              </div>
              <h3 className="mt-3 text-lg font-semibold">{g.title}</h3>
              <p className="muted mt-1 text-sm">{g.desc}</p>
            </>
          )
          // 被后台关掉的游戏保留卡片但不可点，比直接消失更容易让人明白"是关掉了"
          return open ? (
            <Link key={g.id} to={g.path} className="feature-card is-available block p-5">
              {body}
            </Link>
          ) : (
            <div key={g.id} className="feature-card is-coming block p-5">
              {body}
            </div>
          )
        })}
      </div>

      {isOpen('stories') && (
        <>
          <h2 className="section-title mt-10 text-xl">📖 剧情馆</h2>
          <p className="muted mt-1 text-sm">选不同的路，走向不同的结局，故事会一直往里长。</p>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Link to="/games/stories" className="feature-card is-available block p-5 sm:col-span-2">
              <div className="flex items-start justify-between gap-3">
                <span className="text-2xl">🚇</span>
                <span className="chip">
                  已收录 {STORIES.length} 部 · 结局 {gotEndings}/{totalEndings}
                </span>
              </div>
              <h3 className="mt-3 text-lg font-semibold">进入剧情馆</h3>
              <p className="muted mt-1 text-sm">第一部：三点零七分的末班车。悬疑短篇，多结局，藏着一条不太好找的路。</p>
              <span className="accent mt-4 inline-block text-sm font-bold">推开门 →</span>
            </Link>
          </div>
        </>
      )}
    </div>
  )
}
