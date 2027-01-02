import FeatureCard from '../../components/FeatureCard'
import { FEATURES } from '../../registry'
import { useFlags } from '../flags/context'

export default function HandHome() {
  const { isOpen } = useFlags()
  const features = FEATURES.filter((f) => isOpen(f.id))
  return (
    <div>
      {/* 满屏主视觉 */}
      <section className="relative flex min-h-screen flex-col items-center justify-center px-6 text-center">
        {/* 涂鸦装饰（仅手绘主题显示） */}
        <Star className="deco accent absolute left-[8%] top-[18%] h-8 w-8 rotate-12" />
        <Star className="deco accent absolute right-[10%] top-[26%] h-6 w-6 -rotate-12" />
        <span className="deco muted absolute right-[22%] top-[15%] select-none text-2xl">~</span>

        <h1 className="hero-title text-[clamp(2rem,7.5vw,5.5rem)] leading-[1.15] tracking-tight">
          想做个东西，
          <br />
          但没想好做什么，
          <br />
          先做个网站放这吧。
        </h1>

        {/* 手绘波浪下划线 */}
        <svg className="hero-underline mt-5 w-[70%] max-w-md" viewBox="0 0 320 20" fill="none" aria-hidden>
          <path
            d="M4 12 Q 30 3 58 12 T 112 12 T 166 12 T 220 12 T 274 12 T 316 10"
            stroke="currentColor"
            strokeWidth="6"
            strokeLinecap="round"
          />
        </svg>

        <p className="muted mt-6 text-sm sm:text-base">—— 一个还没想清楚要干什么的个人站</p>

        <a
          href="#features"
          className="muted mt-16 text-sm transition-transform hover:translate-y-1 hover:underline"
        >
          往下看看 ↓
        </a>
      </section>

      {/* 功能入口 */}
      <section id="features" className="mx-auto max-w-5xl scroll-mt-20 px-6 pb-28">
        <div className="mb-8 flex items-end gap-3">
          <h2 className="section-title text-2xl sm:text-3xl">这里能玩点啥</h2>
          <span className="muted mb-1 text-sm">目前就几个，后面慢慢加。我知道你很急，但你先别急...</span>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f) => (
            <FeatureCard key={f.id} feature={f} />
          ))}
        </div>
      </section>
    </div>
  )
}

function Star({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M12 2l2.4 6.9L21 11l-6.6 2.1L12 20l-2.4-6.9L3 11l6.6-2.1z" />
    </svg>
  )
}
