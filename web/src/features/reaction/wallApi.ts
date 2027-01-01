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

/** 上今日榜（昵称不填=匿名）；clientId 用于"同一人"去重 */
export async function submitScore(
  ms: number,
  nickname?: string,
  clientId?: string,
): Promise<SubmitResult> {
  const res = await fetch('/api/wall/reaction', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ms, nickname, client_id: clientId }),
  })
  if (!res.ok) {
    return { ok: false, error: `网络好像开小差了（${res.status}）` }
  }
  return (await res.json()) as SubmitResult
}

/** 拉取今日榜；传 ms 可额外拿到自己的名次与击败率 */
export async function fetchLeaderboard(ms?: number): Promise<Leaderboard> {
  const q = ms != null ? `?ms=${ms}` : ''
  try {
    const res = await fetch(`/api/wall/reaction/today${q}`)
    if (!res.ok) return { ok: false, total: 0, top: [] }
    return (await res.json()) as Leaderboard
  } catch {
    return { ok: false, total: 0, top: [] }
  }
}

/** 撤回自己的成绩 */
export async function withdrawScore(id: number): Promise<{ ok: boolean }> {
  try {
    const res = await fetch(`/api/wall/reaction/${id}/withdraw`, { method: 'POST' })
    if (!res.ok) return { ok: false }
    return (await res.json()) as { ok: boolean }
  } catch {
    return { ok: false }
  }
}
