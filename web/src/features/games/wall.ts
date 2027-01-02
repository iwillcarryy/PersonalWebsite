// 游戏成绩墙通用客户端 + 每日挑战工具
export interface LeaderEntry {
  id: number
  nickname: string | null
  score: number
  created_at: string
}
export interface Leaderboard {
  ok: boolean
  total: number
  top: LeaderEntry[]
  rank?: number
  beatPercent?: number
}
export interface SubmitResult {
  ok: boolean
  id?: number
  error?: string
  best?: boolean
  score?: number
}

const CID_KEY = 'pcw.client_id'

export function getClientId(): string {
  try {
    let v = localStorage.getItem(CID_KEY)
    if (!v) {
      v = 'c_' + Math.random().toString(36).slice(2) + Date.now().toString(36)
      localStorage.setItem(CID_KEY, v)
    }
    return v
  } catch {
    return 'anon'
  }
}

export async function submitScore(feature: string, score: number, nickname?: string): Promise<SubmitResult> {
  try {
    const res = await fetch(`/api/wall/${feature}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ score, nickname, client_id: getClientId() }),
    })
    if (!res.ok) return { ok: false, error: `网络开小差了（${res.status}）` }
    return (await res.json()) as SubmitResult
  } catch {
    return { ok: false, error: '网络错误' }
  }
}

export async function fetchLeaderboard(feature: string, score?: number): Promise<Leaderboard> {
  const q = score != null ? `?score=${score}` : ''
  try {
    const res = await fetch(`/api/wall/${feature}/today${q}`)
    if (!res.ok) return { ok: false, total: 0, top: [] }
    return (await res.json()) as Leaderboard
  } catch {
    return { ok: false, total: 0, top: [] }
  }
}

export async function withdrawScore(feature: string, id: number): Promise<{ ok: boolean }> {
  try {
    const res = await fetch(`/api/wall/${feature}/${id}/withdraw`, { method: 'POST' })
    if (!res.ok) return { ok: false }
    return (await res.json()) as { ok: boolean }
  } catch {
    return { ok: false }
  }
}

/** 每日挑战种子：同一天全站一致 */
export function dailySeed(): number {
  const d = new Date()
  return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate()
}

/** 可复现的伪随机数生成器 */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0
  return function () {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** 个人最佳（本地记录） */
export function getBest(feature: string): number | null {
  try {
    const v = localStorage.getItem(`pcw.best.${feature}`)
    return v == null ? null : Number(v)
  } catch {
    return null
  }
}

export function setBest(feature: string, score: number, lowerBetter = false): void {
  try {
    const cur = getBest(feature)
    const better = cur == null || (lowerBetter ? score < cur : score > cur)
    if (better) localStorage.setItem(`pcw.best.${feature}`, String(score))
  } catch {
    /* ignore */
  }
}
