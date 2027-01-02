import { Link } from 'react-router-dom'
import { STORIES, collectedCount } from './registry'
import { useFlags } from '../flags/context'

export default function StoriesHub() {
  const { isOpen } = useFlags()

  return (
    <div className="mx-auto max-w-3xl px-5 pb-24 pt-24">
      <Link to="/games" className="muted text-sm hover:underline">
        ← 游戏厅
      </Link>
      <h1 className="brand mt-4 text-3xl">📖 剧情馆</h1>
      <p className="muted mt-2 text-sm">你的每个选择都会改写走向，故事会一直往里长。</p>

      <div className="mt-6 grid gap-4">
        {STORIES.map((s) => {
          const open = isOpen(s.id)
          const got = collectedCount(s.id)
          const body = (
            <>
              {s.cover && <img className="story-card-cover" src={s.cover} alt={s.title} loading="lazy" />}
              <div className="p-5">
                <div className="flex items-start justify-between gap-3">
                  <span className="text-3xl">{s.emoji}</span>
                  <span className="chip">{open ? `结局 ${got}/${s.endings.length}` : '已关闭'}</span>
                </div>
                <h2 className="section-title mt-3 text-lg">{s.title}</h2>
                <p className="muted mt-1 text-sm">{s.subtitle}</p>
                <p className="mt-3 text-sm leading-relaxed">{s.intro}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {s.tags.map((t) => (
                    <span key={t.id} className="story-tag-chip">
                      {t.emoji} {t.label}
                    </span>
                  ))}
                </div>
                {open && <span className="accent mt-4 inline-block text-sm font-bold">开始这趟车 →</span>}
              </div>
            </>
          )
          return open ? (
            <Link key={s.id} to={`/games/stories/${s.id}`} className="feature-card is-available block overflow-hidden">
              {body}
            </Link>
          ) : (
            <div key={s.id} className="feature-card is-coming block overflow-hidden">
              {body}
            </div>
          )
        })}
      </div>
    </div>
  )
}
