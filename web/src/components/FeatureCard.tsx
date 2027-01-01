import { Link } from 'react-router-dom'
import type { Feature } from '../registry'
import { FeatureIcon } from './SignIcon'

export default function FeatureCard({ feature }: { feature: Feature }) {
  const available = feature.status === 'available'

  const inner = (
    <>
      <div className="flex items-start justify-between">
        <span className="text-3xl sm:text-4xl">
          <FeatureIcon id={feature.id} emoji={feature.emoji} size={34} />
        </span>
        <span className={`feature-badge ${available ? '' : 'is-coming'}`}>
          {available ? feature.tag ?? '可以玩' : '敬请期待'}
        </span>
      </div>
      <h3 className="section-title mt-4 text-xl">{feature.title}</h3>
      <p className="muted mt-1 text-sm leading-relaxed">{feature.description}</p>
      <span className="accent mt-4 inline-block text-sm font-bold">
        {available ? '进去看看 →' : '还没上线…'}
      </span>
    </>
  )

  const base = 'feature-card flex flex-col p-5'

  if (available) {
    return (
      <Link to={feature.path} className={`${base} is-available`}>
        {inner}
      </Link>
    )
  }
  return <div className={`${base} is-coming`}>{inner}</div>
}
