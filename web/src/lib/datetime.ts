/** 把服务端时间戳（带时区，如 2027-01-02T19:47:58+08:00）格式化成浏览者本地时间。 */
export function formatDateTime(iso: string): string {
  if (!iso) return '—'
  const d = new Date(iso)
  // 解析失败时退回原始串的 "MM-DD HH:mm"，至少不至于显示空白
  if (Number.isNaN(d.getTime())) return iso.slice(5, 16).replace('T', ' ')
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`
}
