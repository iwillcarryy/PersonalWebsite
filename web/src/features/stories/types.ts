// 剧情类游戏的数据契约：一个故事 = 一张节点图 + 若干结局 + 一套结局判定规则

/** 四维人格标签 */
export type TagId = 'curious' | 'caution' | 'wit' | 'empathy'

export interface TagMeta {
  id: TagId
  label: string
  emoji: string
  desc: string
}

export type TagState = Record<TagId, number>

/** 线索/标记：收集满了才可能解锁隐藏结局 */
export interface ClueMeta {
  id: string
  label: string
}

export interface Choice {
  id: string
  label: string
  /** 该选择偏向的标签，会累加到人格标签卡上 */
  tag?: TagId
  /** 该选择顺手记下的线索 */
  flag?: string
  /** 普通选项：继续到下一个节点 */
  next?: string
  /** 终局选项：命中则立刻结算结局（值交给 judge 判定） */
  final?: string
}

/** 插画的动效类型：静态之外的轻量"动图"效果，全部由 CSS 驱动 */
export type MotionKind = 'drift' | 'flicker' | 'ripple' | 'pulse'

export interface StoryNode {
  id: string
  /** 场景标题，显示在正文上方 */
  title: string
  /** 正文段落 */
  text: string[]
  /** 本幕插画（public 下的绝对路径） */
  image?: string
  /** 插画动效 */
  motion?: MotionKind
  choices: Choice[]
}

export interface Ending {
  id: string
  /** 结局编号，如「结局 01」 */
  no: string
  title: string
  emoji: string
  /** 结局基调，仅用于文案侧的小标签 */
  tone: string
  /** 一句话点评（图鉴里展示） */
  summary: string
  /** 结局正文 */
  lines: string[]
  /** 结局插画 */
  image?: string
  motion?: MotionKind
}

export interface EndingContext {
  tags: TagState
  flags: string[]
  finalChoice: string
}

export interface Story {
  id: string
  title: string
  subtitle: string
  emoji: string
  /** 开场简介（剧情馆卡片与开篇提示用） */
  intro: string
  /** 封面插画 */
  cover?: string
  tags: TagMeta[]
  clues: ClueMeta[]
  start: string
  nodes: Record<string, StoryNode>
  endings: Ending[]
  /** 结局判定：先判隐藏，再按主导标签与终局选择分流 */
  judge: (ctx: EndingContext) => string
}

/** 一条人格标签卡 */
export interface TagCardItem {
  meta: TagMeta
  value: number
  percent: number
}

/** 本地存档 */
export interface StoryProgress {
  nodeId: string
  tags: TagState
  flags: string[]
  history: HistoryStep[]
}

export interface HistoryStep {
  nodeId: string
  tags: TagState
  flags: string[]
}
