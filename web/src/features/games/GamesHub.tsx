import { Link } from 'react-router-dom'
import { getBest } from './wall'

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
  return (
    <div className="mx-auto max-w-3xl px-5 pb-24 pt-24">
      <Link to="/" className="muted text-sm hover:underline">
        ← x的客厅
      </Link>
      <h1 className="brand mt-4 text-3xl">🎮 游戏厅</h1>
      <p className="muted mt-2 text-sm">挑一个玩玩，成绩可以上今日榜。</p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {GAMES.map((g) => {
          const best = bestOf(g.id)
          return (
            <Link key={g.id} to={g.path} className="feature-card block p-5">
              <div className="flex items-center justify-between">
                <span className="text-2xl">{g.emoji}</span>
                <span className="chip">{best != null ? `最佳 ${best}${g.unit}` : '未挑战'}</span>
              </div>
              <h2 className="mt-3 text-lg font-semibold">{g.title}</h2>
              <p className="muted mt-1 text-sm">{g.desc}</p>
            </Link>
          )
        })}
      </div>
    </div>
  )
}
