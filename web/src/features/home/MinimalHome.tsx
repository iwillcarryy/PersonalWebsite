import { Link } from 'react-router-dom'
import { FEATURES } from '../../registry'
import { useFlags } from '../flags/context'

export default function MinimalHome() {
  const { isOpen } = useFlags()
  const features = FEATURES.filter((f) => isOpen(f.id))
  return (
    <div className="page-minimal">
      {/* 封面 */}
      <section className="min-hero">
        <div className="min-hero__meta">个人站 · Portfolio — 2027 · 还在搭建中</div>

        <div className="min-hero__grid">
          <h1 className="min-hero__title">
            想做个东西，
            <br />
            但没想好做什么，
            <br />
            <em>先做个网站放这吧。</em>
          </h1>

          <div className="min-hero__aside">
            <span className="min-index">01</span>
            <span className="min-rule" />
            <span className="min-aside-text">下滑浏览 Scroll</span>
          </div>
        </div>

        <div className="min-hero__foot">
          <span>x的客厅</span>
          <span>Index 01 / 03</span>
          <a href="#features" style={{ color: 'inherit' }}>
            看功能 ↓
          </a>
        </div>
      </section>

      {/* 索引式功能列表 */}
      <section className="min-list" id="features">
        <header className="min-list__head">
          <span>Index — 这里能玩点啥</span>
          <span>0{features.length} 项</span>
        </header>

        {features.map((f, i) => {
          const available = f.status === 'available'
          const no = String(i + 1).padStart(2, '0')
          const content = (
            <>
              <span className="min-row__no">{no}</span>
              <span className="min-row__title">{f.title}</span>
              <span className="min-row__tag">{available ? `${f.tag ?? '可以玩'} ↗` : '敬请期待'}</span>
              <span className="min-row__desc">{f.description}</span>
            </>
          )
          return available ? (
            <Link key={f.id} to={f.path} className="min-row is-available">
              {content}
            </Link>
          ) : (
            <div key={f.id} className="min-row is-coming">
              {content}
            </div>
          )
        })}
      </section>

      <footer className="min-foot">© 2027 · x的客厅</footer>
    </div>
  )
}
