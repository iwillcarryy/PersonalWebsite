export type ThemeId = 'handdrawn' | 'minimal' | 'tech'

export interface ThemeMeta {
  id: ThemeId
  label: string
  desc: string
  dot: string
}

// 可选风格清单：新增风格 = 这里加一条 + themes/ 下加一个 css 文件即可
export const THEMES: ThemeMeta[] = [
  { id: 'handdrawn', label: '手绘趣味', desc: '米白奶油黄，手写可爱', dot: '#f5d26b' },
  { id: 'minimal', label: '高级简约', desc: '留白克制，黑白灰', dot: '#161616' },
  { id: 'tech', label: '科技酷炫', desc: '深色霓虹，极客氛围', dot: '#22d3ee' },
]

export const THEME_STORAGE_KEY = 'pcw.theme'
export const DEFAULT_THEME: ThemeId = 'handdrawn'

export function isThemeId(v: unknown): v is ThemeId {
  return typeof v === 'string' && THEMES.some((t) => t.id === v)
}
