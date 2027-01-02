export type FeatureStatus = 'available' | 'coming'

export interface Feature {
  id: string
  title: string
  description: string
  emoji: string
  path: string
  status: FeatureStatus
  tag?: string
}

// 功能注册表：站内所有可玩功能登记在此。
// 新增一个功能 = 这里加一条 + features/ 下建一个组件目录 + App.tsx 里加一条路由。
// 未来的 agent 也可以作为一个新条目接入这张表。
export const FEATURES: Feature[] = [
  {
    id: 'roulette',
    title: '今天吃什么',
    description: '转一转，让命运替你决定早中晚餐。',
    emoji: '🍜',
    path: '/roulette',
    status: 'available',
    tag: '大转盘',
  },
  {
    id: 'ideas',
    title: '投递一个想法',
    description: '有点子、建议或吐槽？投进来，作者会认真看。',
    emoji: '💡',
    path: '/ideas',
    status: 'available',
    tag: '反馈',
  },
  {
    id: 'fortune',
    title: '今日运势',
    description: '抽一支今天的签，给今天讨个好彩头。',
    emoji: '🔮',
    path: '/fortune',
    status: 'available',
    tag: '抽签',
  },
  {
    id: 'games',
    title: '游戏厅',
    description: '反应力、打地鼠、找不同色、数字记忆，进来玩一把。',
    emoji: '🎮',
    path: '/games',
    status: 'available',
    tag: '小游戏',
  },
  {
    id: 'agent',
    title: 'AI 小助手',
    description: '让 AI 帮你做决定、聊聊天、干点活。',
    emoji: '🤖',
    path: '/agent',
    status: 'coming',
    tag: 'agent',
  },
  {
    id: 'about',
    title: '关于这儿',
    description: '这个网站是怎么一点点长出来的。',
    emoji: '✦',
    path: '/about',
    status: 'coming',
  },
]
