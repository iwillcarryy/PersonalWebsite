import type { Story } from './types'
import lastTrain from './lastTrain'

// 剧情馆书目：新增一部剧情 = 这里加一个故事对象 + 在 STORIES 里登记
export const STORIES: Story[] = [lastTrain]

export function getStory(id: string | undefined): Story | undefined {
  if (!id) return undefined
  return STORIES.find((s) => s.id === id)
}

/** 已收集的结局数量（本地图鉴） */
export function collectedCount(storyId: string): number {
  try {
    const raw = localStorage.getItem(`pcw.story.${storyId}.gallery`)
    if (!raw) return 0
    const arr = JSON.parse(raw)
    return Array.isArray(arr) ? arr.length : 0
  } catch {
    return 0
  }
}
