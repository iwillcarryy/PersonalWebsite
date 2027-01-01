export interface IdeaPayload {
  content: string
  category?: string
  nickname?: string
  contact?: string
  website?: string // 蜜罐字段
}

export interface IdeaResult {
  ok: boolean
  id?: number
  error?: string
}

export async function submitIdea(payload: IdeaPayload): Promise<IdeaResult> {
  const res = await fetch('/api/ideas', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  if (!res.ok) {
    return { ok: false, error: `网络好像开小差了（${res.status}）` }
  }
  return (await res.json()) as IdeaResult
}
