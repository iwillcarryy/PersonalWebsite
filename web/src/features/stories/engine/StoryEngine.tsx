import { useCallback, useEffect, useState, type CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import type { Choice, HistoryStep, MotionKind, Story, TagId, TagState } from '../types'

const TAG_IDS: TagId[] = ['curious', 'caution', 'wit', 'empathy']

function emptyTags(): TagState {
  return { curious: 0, caution: 0, wit: 0, empathy: 0 }
}

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return fallback
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

function writeJson(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* 无痕模式等情况忽略 */
  }
}

function removeKey(key: string): void {
  try {
    localStorage.removeItem(key)
  } catch {
    /* ignore */
  }
}

function progressKey(storyId: string): string {
  return `pcw.story.${storyId}.progress`
}

function galleryKey(storyId: string): string {
  return `pcw.story.${storyId}.gallery`
}

interface PlayState {
  nodeId: string
  tags: TagState
  flags: string[]
  history: HistoryStep[]
  endingId: string | null
}

interface SavedProgress {
  nodeId?: string
  tags?: Partial<TagState>
  flags?: string[]
  history?: HistoryStep[]
}

/** 读取本地进度：节点必须仍然存在于剧本里，存档损坏就当新开局 */
function initState(story: Story): PlayState {
  const saved = readJson<SavedProgress | null>(progressKey(story.id), null)
  if (saved && typeof saved.nodeId === 'string' && story.nodes[saved.nodeId]) {
    const tags = emptyTags()
    for (const id of TAG_IDS) {
      const v = Number(saved.tags?.[id] ?? 0)
      tags[id] = Number.isFinite(v) && v > 0 ? v : 0
    }
    const clueIds = new Set(story.clues.map((c) => c.id))
    const flags = Array.isArray(saved.flags) ? saved.flags.filter((f) => clueIds.has(f)) : []
    const history = Array.isArray(saved.history) ? saved.history.filter((h) => h && story.nodes[h.nodeId]) : []
    return { nodeId: saved.nodeId, tags, flags, history, endingId: null }
  }
  return { nodeId: story.start, tags: emptyTags(), flags: [], history: [], endingId: null }
}

/** 一幕剧照：铺满场景卡上半部，文字叠在它上面 */
function SceneArt({ src, alt, motion }: { src?: string; alt: string; motion?: MotionKind }) {
  if (!src) return null
  return (
    <img
      className={`story-stage-img ${motion ? `is-${motion}` : ''}`}
      src={src}
      alt={alt}
      loading="lazy"
      decoding="async"
    />
  )
}

export default function StoryEngine({ story }: { story: Story }) {
  const [state, setState] = useState<PlayState>(() => initState(story))
  const [gallery, setGallery] = useState<string[]>(() => readJson<string[]>(galleryKey(story.id), []))

  const node = story.nodes[state.nodeId] ?? story.nodes[story.start]
  const ending = state.endingId ? story.endings.find((e) => e.id === state.endingId) ?? null : null

  // 未结算时持续写进度，刷新后可以接着走
  useEffect(() => {
    if (state.endingId) return
    writeJson(progressKey(story.id), {
      nodeId: state.nodeId,
      tags: state.tags,
      flags: state.flags,
      history: state.history,
    })
  }, [state, story.id])

  // 走出结局：清掉进度，把结局收进图鉴
  useEffect(() => {
    const eid = state.endingId
    if (!eid) return
    removeKey(progressKey(story.id))
    setGallery((prev) => {
      if (prev.includes(eid)) return prev
      const next = [...prev, eid]
      writeJson(galleryKey(story.id), next)
      return next
    })
  }, [state.endingId, story.id])

  // 预取下一幕的插画，切场景时不至于先空白一下
  useEffect(() => {
    for (const c of node.choices) {
      const next = c.next ? story.nodes[c.next] : undefined
      if (next?.image) {
        const img = new Image()
        img.src = next.image
      }
    }
  }, [node, story.nodes])

  const choose = useCallback(
    (choice: Choice) => {
      setState((prev) => {
        const tags = { ...prev.tags }
        if (choice.tag) tags[choice.tag] += 1
        const flags = choice.flag && !prev.flags.includes(choice.flag) ? [...prev.flags, choice.flag] : prev.flags
        const history = [...prev.history, { nodeId: prev.nodeId, tags: prev.tags, flags: prev.flags }]

        if (choice.final) {
          return { nodeId: prev.nodeId, tags, flags, history, endingId: story.judge({ tags, flags, finalChoice: choice.final }) }
        }
        const nextId = choice.next && story.nodes[choice.next] ? choice.next : prev.nodeId
        return { nodeId: nextId, tags, flags, history, endingId: null }
      })
    },
    [story],
  )

  const undo = useCallback(() => {
    setState((prev) => {
      if (prev.history.length === 0) return prev
      const last = prev.history[prev.history.length - 1]
      return {
        nodeId: last.nodeId,
        tags: last.tags,
        flags: last.flags,
        history: prev.history.slice(0, -1),
        endingId: null,
      }
    })
  }, [])

  const restart = useCallback(() => {
    setState({ nodeId: story.start, tags: emptyTags(), flags: [], history: [], endingId: null })
  }, [story.start])

  const tagMax = Math.max(1, ...TAG_IDS.map((id) => state.tags[id] ?? 0))

  return (
    <div className="mx-auto max-w-3xl px-5 pb-24 pt-24">
      <Link to="/games/stories" className="muted text-sm hover:underline">
        ← 剧情馆
      </Link>

      <header className="mt-4">
        <h1 className="brand text-2xl sm:text-3xl">
          {story.emoji} {story.title}
        </h1>
        <p className="muted mt-1 text-sm">{story.subtitle}</p>
      </header>

      {ending ? (
        <section className="mt-6">
          <article className="story-card">
            <div className="story-stage">
              <SceneArt key={ending.id} src={ending.image} alt={ending.title} motion={ending.motion} />
              <div className="story-stage-body">
                <div className="story-stage-head">
                  <span className="story-stage-meta">{ending.no}</span>
                  <span className="chip chip-active">{ending.tone}</span>
                </div>
                <h2 className="story-stage-title mt-1">
                  {ending.emoji} {ending.title}
                </h2>
                <div className="story-lines mt-3">
                  {ending.lines.map((line, i) => (
                    <p key={i} style={{ '--i': i } as CSSProperties}>
                      {line}
                    </p>
                  ))}
                </div>
              </div>
            </div>
          </article>

          <div className="panel-soft mt-4 p-4">
            <div className="flex items-baseline justify-between">
              <h3 className="section-title text-base">你的人格标签</h3>
              <span className="muted text-xs">
                结局收集 {gallery.length}/{story.endings.length}
              </span>
            </div>
            <div className="mt-3 space-y-2.5">
              {story.tags.map((t) => {
                const v = state.tags[t.id] ?? 0
                return (
                  <div key={t.id}>
                    <div className="flex items-center justify-between text-sm">
                      <span>
                        {t.emoji} {t.label}
                        <span className="muted ml-2 text-xs">{t.desc}</span>
                      </span>
                      <span className="mono muted text-xs">{v}</span>
                    </div>
                    <div className="story-tag-track mt-1">
                      <div className="story-tag-fill" style={{ width: `${(v / tagMax) * 100}%` }} />
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          <div className="panel mt-4 p-5">
            <h3 className="section-title text-base">结局图鉴</h3>
            <p className="muted mt-1 text-xs">{ending.summary}</p>
            <ol className="mt-3 space-y-2">
              {story.endings.map((e) => {
                const got = gallery.includes(e.id)
                return (
                  <li key={e.id} className={`story-gallery-row ${got ? '' : 'is-locked'}`}>
                    <span className="mono muted text-xs">{got ? e.no : '???'}</span>
                    <span>{got ? `${e.emoji} ${e.title}` : '🔒 尚未抵达'}</span>
                  </li>
                )
              })}
            </ol>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <button type="button" className="btn" onClick={restart}>
              再走一遍
            </button>
            {state.history.length > 0 && (
              <button type="button" className="chip" onClick={undo}>
                ← 回到上一个选择
              </button>
            )}
            <Link to="/games/stories" className="muted text-sm hover:underline">
              回剧情馆
            </Link>
          </div>
        </section>
      ) : (
        <section className="mt-6">
          <article className="story-card">
            <div className="story-stage">
              <SceneArt
                key={`${node.id}-${state.history.length}`}
                src={node.image}
                alt={node.title}
                motion={node.motion}
              />
              <div className="story-stage-body">
                <div className="story-stage-head">
                  <h2 className="story-stage-title">{node.title}</h2>
                  <span className="story-stage-meta">
                    {state.flags.length}/{story.clues.length} 线索
                  </span>
                </div>
                <div className="story-lines mt-2" key={`${node.id}-${state.history.length}`}>
                  {node.text.map((line, i) => (
                    <p key={i} style={{ '--i': i } as CSSProperties}>
                      {line}
                    </p>
                  ))}
                </div>
              </div>
            </div>

            <div
              className="story-choices"
              key={`choices-${node.id}-${state.history.length}`}
              style={{ '--delay': `${(node.text.length * 0.32 + 0.12).toFixed(2)}s` } as CSSProperties}
            >
              {node.choices.map((c) => {
                const meta = c.tag ? story.tags.find((t) => t.id === c.tag) : undefined
                return (
                  <button key={c.id} type="button" className="story-choice" onClick={() => choose(c)}>
                    <span className="story-choice-label">{c.label}</span>
                    {meta && (
                      <span className="story-choice-tag">
                        {meta.emoji} {meta.label}
                      </span>
                    )}
                  </button>
                )
              })}
            </div>
          </article>

          <div className="panel-soft mt-4 p-4">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              {story.tags.map((t) => (
                <span key={t.id} className={`story-tag-chip ${state.tags[t.id] > 0 ? 'is-on' : ''}`}>
                  {t.emoji} {t.label} {state.tags[t.id]}
                </span>
              ))}
              <span className="muted">
                线索 {state.flags.length}/{story.clues.length}
              </span>
            </div>

            {story.clues.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {story.clues.map((c) => {
                  const got = state.flags.includes(c.id)
                  return (
                    <span key={c.id} className={`story-clue ${got ? 'is-on' : ''}`}>
                      {got ? `📎 ${c.label}` : '🔒 未发现'}
                    </span>
                  )
                })}
              </div>
            )}

            <div className="mt-4 flex flex-wrap items-center gap-3 text-sm">
              <button type="button" className="chip" onClick={undo} disabled={state.history.length === 0}>
                ← 回退一步
              </button>
              <button type="button" className="muted hover:underline" onClick={restart}>
                重新开始
              </button>
              <span className="muted ml-auto text-xs">
                已收集结局 {gallery.length}/{story.endings.length}
              </span>
            </div>
          </div>
        </section>
      )}
    </div>
  )
}
