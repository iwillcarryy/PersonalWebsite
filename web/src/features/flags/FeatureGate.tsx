import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { useFlags } from './context'

/** 路由/页面级开关：功能被关掉时给一个统一的"歇业"页面 */
export default function FeatureGate({ feature, children }: { feature: string; children: ReactNode }) {
  const { isOpen } = useFlags()
  if (isOpen(feature)) return <>{children}</>

  return (
    <div className="mx-auto max-w-3xl px-5 pb-24 pt-24">
      <Link to="/" className="muted text-sm hover:underline">
        ← 回首页
      </Link>
      <div className="panel mt-6 p-6">
        <h1 className="section-title text-xl">这块暂时关掉了</h1>
        <p className="muted mt-2 text-sm">这里正在歇业，换个地方逛逛吧。</p>
      </div>
    </div>
  )
}
