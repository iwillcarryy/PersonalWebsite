/** 后台"功能管理"里可开关的条目。key 与前端功能 id 一一对应，后端只存 overrides。 */
export type SwitchGroup = 'site' | 'games' | 'stories'

export interface SwitchDef {
  key: string
  label: string
  hint: string
  group: SwitchGroup
}

export const SWITCH_GROUPS: { id: SwitchGroup; title: string; desc: string }[] = [
  { id: 'site', title: '页面功能', desc: '首页上的整块功能入口' },
  { id: 'games', title: '小游戏', desc: '游戏厅里的四个小游戏' },
  { id: 'stories', title: '剧情馆', desc: '剧情馆入口与馆内每一部作品' },
]

export const SWITCHES: SwitchDef[] = [
  { key: 'roulette', label: '今天吃什么', hint: '大转盘', group: 'site' },
  { key: 'ideas', label: '投递一个想法', hint: '反馈', group: 'site' },
  { key: 'fortune', label: '今日运势', hint: '抽签', group: 'site' },
  { key: 'games', label: '游戏厅', hint: '关闭后 /games 整个不可访问', group: 'site' },
  { key: 'stories', label: '剧情馆', hint: '关闭后 /games/stories 不可访问', group: 'site' },
  { key: 'reaction', label: '反应力测试', hint: '小游戏', group: 'games' },
  { key: 'mole', label: '打地鼠', hint: '小游戏', group: 'games' },
  { key: 'color', label: '找不同色', hint: '小游戏', group: 'games' },
  { key: 'memory', label: '数字记忆', hint: '小游戏', group: 'games' },
  { key: 'last-train', label: '三点零七分的末班车', hint: '剧情 · 5 个结局', group: 'stories' },
]
