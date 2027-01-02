import { Link, useParams } from 'react-router-dom'
import StoryEngine from './engine/StoryEngine'
import { getStory } from './registry'
import FeatureGate from '../flags/FeatureGate'

export default function StoryPlayer() {
  const { id } = useParams()
  const story = getStory(id)

  if (!story) {
    return (
      <div className="mx-auto max-w-3xl px-5 pb-24 pt-24">
        <Link to="/games/stories" className="muted text-sm hover:underline">
          ← 剧情馆
        </Link>
        <div className="panel mt-6 p-6">
          <h1 className="section-title text-xl">这个故事还没写出来</h1>
          <p className="muted mt-2 text-sm">可能是链接写错了，也可能它还在路上。</p>
        </div>
      </div>
    )
  }

  return (
    <FeatureGate feature="stories">
      <FeatureGate feature={story.id}>
        <StoryEngine key={story.id} story={story} />
      </FeatureGate>
    </FeatureGate>
  )
}
