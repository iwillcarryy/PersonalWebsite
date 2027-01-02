import { Link } from 'react-router-dom'
import { FEATURES } from '../../registry'
import { FeatureIcon } from '../../components/SignIcon'
import { useFlags } from '../flags/context'

export default function TechHome() {
  const { isOpen } = useFlags()
  const features = FEATURES.filter((f) => isOpen(f.id))
  return (
    <div className="page-tech">
      {/* 终端封面 */}
      <section className="tech-hero">
        <div className="tech-status">
          <span className="led blink" /> SYS::ONLINE · v0.1.0 · 还在搭建中
        </div>

        <div className="tech-frame">
          <span className="tech-corner tech-corner--tl" />
          <span className="tech-corner tech-corner--tr" />
          <span className="tech-corner tech-corner--bl" />
          <span className="tech-corner tech-corner--br" />

          <p className="tech-prompt">&gt; whoami</p>
          <h1 className="tech-title">
            想做个东西，
            <br />
            但没想好做什么，
            <br />
            先做个网站放这吧<span className="tech-cursor">_</span>
          </h1>

          <div className="tech-readouts">
            <span>MEM 64%</span>
            <span>PING 12ms</span>
            <span>MODE: IDLE</span>
            <span>NODE: x的客厅</span>
          </div>
        </div>

        <div className="tech-scroll">▼ SCROLL_DOWN — 查看 MODULES</div>
      </section>

      {/* 模块化功能卡片 */}
      <section className="tech-modules" id="features">
        <div className="tech-modules__head">// MODULES — 这里能玩点啥 · 0{features.length}</div>
        <div className="tech-grid">
          {features.map((f, i) => {
            const available = f.status === 'available'
            const body = (
              <>
                <div className="tech-mod__bar">
                  <span>MODULE_0{i + 1}</span>
                  <span className="tech-mod__led">
                    <span className={`led ${available ? 'blink' : ''}`} />
                    {available ? 'ACTIVE' : 'LOCKED'}
                  </span>
                </div>
                <div className="tech-mod__emoji">
                  <FeatureIcon id={f.id} emoji={f.emoji} size={28} />
                </div>
                <h3 className="tech-mod__title">{f.title}</h3>
                <p className="tech-mod__desc">{f.description}</p>
                <div className="tech-mod__cta">{available ? '打开 →' : '未解锁…'}</div>
              </>
            )
            return available ? (
              <Link key={f.id} to={f.path} className="tech-mod is-available">
                {body}
              </Link>
            ) : (
              <div key={f.id} className="tech-mod is-coming">
                {body}
              </div>
            )
          })}
        </div>
      </section>
    </div>
  )
}
