import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useTheme } from '../../theme/ThemeProvider'
import { getCopy, pick } from './copy'
import { submitIdea } from './api'

const MIN = 5
const MAX = 800

type Step = 'compose' | 'sign' | 'success'

export default function IdeasPage() {
  const { theme } = useTheme()
  const c = getCopy(theme)

  const [step, setStep] = useState<Step>('compose')
  const [content, setContent] = useState('')
  const [category, setCategory] = useState('')
  const [signChoice, setSignChoice] = useState(false)
  const [nickname, setNickname] = useState('')
  const [contact, setContact] = useState('')
  const [honeypot, setHoneypot] = useState('')
  const [promptText, setPromptText] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [resultId, setResultId] = useState<number | null>(null)
  const [successText, setSuccessText] = useState('')

  const isMin = theme === 'minimal'
  const isTech = theme === 'tech'

  function goSign() {
    if (content.trim().length < MIN) {
      setError('再多写一点点吧，至少几个字～')
      return
    }
    setError('')
    setPromptText(pick(c.prompts))
    setStep('sign')
  }

  async function doSubmit(nick: string, mail: string) {
    setSubmitting(true)
    setError('')
    try {
      const res = await submitIdea({
        content: content.trim(),
        category: category || undefined,
        nickname: nick || undefined,
        contact: mail || undefined,
        website: honeypot,
      })
      if (!res.ok) {
        setError(res.error || '投递失败，稍后再试～')
        return
      }
      const text = nick ? pick(c.thanksName).replace('{name}', nick) : pick(c.thanksAnon)
      setSuccessText(text)
      setResultId(res.id ?? 0)
      setStep('success')
    } catch {
      setError('网络好像开小差了，稍后再试～')
    } finally {
      setSubmitting(false)
    }
  }

  function reset() {
    setStep('compose')
    setContent('')
    setCategory('')
    setSignChoice(false)
    setNickname('')
    setContact('')
    setError('')
    setResultId(null)
    setSuccessText('')
  }

  return (
    <div className="mx-auto max-w-2xl px-5 pb-24 pt-24">
      {/* 顶部标题区（按主题切换） */}
      {isMin ? (
        <div className="mb-6">
          <Link to="/" className="min-kicker hover:underline">
            ← 一个人的客厅
          </Link>
          <div className="mt-2 flex items-baseline justify-between border-b border-[color:var(--border)] pb-2">
            <h1 className="min-hero__title" style={{ fontSize: 'clamp(1.6rem,4vw,2.6rem)' }}>
              投递一个想法
            </h1>
            <span className="min-kicker">Index / Ideas</span>
          </div>
        </div>
      ) : isTech ? (
        <div className="mb-6 flex items-center justify-between">
          <Link to="/" className="tech-online hover:underline">
            ← 返回
          </Link>
          <span className="mono text-sm" style={{ color: 'var(--accent)' }}>
            // IDEA_INBOX
          </span>
        </div>
      ) : (
        <div className="mb-6 flex items-center justify-between">
          <Link to="/" className="muted text-sm hover:underline">
            ← 回到客厅
          </Link>
          <span className="brand text-lg">💡 投递一个想法</span>
        </div>
      )}

      {/* 蜜罐：真人看不到，机器人常会填 */}
      <input
        type="text"
        name="website"
        value={honeypot}
        onChange={(e) => setHoneypot(e.target.value)}
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        style={{ position: 'absolute', left: '-9999px', width: 1, height: 1, opacity: 0 }}
      />

      {step === 'compose' && (
        <div className="panel p-6 sm:p-8">
          <textarea
            className="field w-full resize-y"
            style={{ minHeight: '9rem' }}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder={c.placeholder}
            maxLength={MAX}
          />
          <div className="mt-1 text-right text-xs muted">
            {content.length}/{MAX}
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {c.categories.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`chip ${category === cat ? 'chip-active' : ''}`}
                onClick={() => setCategory(category === cat ? '' : cat)}
              >
                {cat}
              </button>
            ))}
          </div>

          {error && (
            <p className="mt-3 text-sm" style={{ color: '#e5484d' }}>
              {error}
            </p>
          )}

          <div className="mt-6">
            <button type="button" className="btn" onClick={goSign}>
              {c.submit}
            </button>
          </div>
        </div>
      )}

      {step === 'sign' && (
        <div className="panel-soft p-6 text-center sm:p-8">
          <p className="text-4xl">{c.plane}</p>
          <p className="section-title mt-3 text-lg">{promptText}</p>

          {!signChoice ? (
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <button type="button" className="btn" onClick={() => setSignChoice(true)}>
                {c.nameBtn}
              </button>
              <button
                type="button"
                className="chip"
                disabled={submitting}
                onClick={() => doSubmit('', '')}
              >
                {c.anonBtn}
              </button>
            </div>
          ) : (
            <div className="mt-5 space-y-3 text-left">
              <input
                className="field w-full"
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                placeholder={c.namePlaceholder}
                maxLength={24}
              />
              <input
                className="field w-full"
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                placeholder={c.contactPlaceholder}
                maxLength={120}
              />
              <div className="flex flex-wrap justify-center gap-3 pt-1">
                <button
                  type="button"
                  className="btn"
                  disabled={submitting}
                  onClick={() => doSubmit(nickname.trim(), contact.trim())}
                >
                  {submitting ? '投递中…' : c.confirm}
                </button>
                <button
                  type="button"
                  className="chip"
                  disabled={submitting}
                  onClick={() => doSubmit('', '')}
                >
                  {c.anonBtn}
                </button>
              </div>
            </div>
          )}

          {error && (
            <p className="mt-3 text-sm" style={{ color: '#e5484d' }}>
              {error}
            </p>
          )}

          <button
            type="button"
            className="muted mt-4 text-xs hover:underline"
            onClick={() => setStep('compose')}
          >
            ← 返回改改内容
          </button>
        </div>
      )}

      {step === 'success' && (
        <div className="panel p-8 text-center">
          <p className="text-5xl">{c.plane}</p>
          <p className="section-title mt-4 text-xl">{successText}</p>
          {resultId ? (
            <p className="mono mt-3 text-sm muted">
              脑洞编号 #{String(resultId).padStart(4, '0')}
            </p>
          ) : null}
          <div className="mt-6">
            <button type="button" className="btn" onClick={reset}>
              {c.again}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
