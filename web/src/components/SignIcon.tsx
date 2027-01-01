/** 签筒图标（抽签功能的统一图标，替代占卜球） */
export function SignIcon({ size = 56 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden>
      <path
        d="M21 41 H43 L39.5 57 H24.5 Z"
        fill="var(--accent)"
        opacity="0.18"
        stroke="var(--accent)"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <rect x="27" y="9" width="4" height="30" rx="2" fill="currentColor" transform="rotate(-11 29 24)" />
      <rect x="33" y="6" width="4" height="33" rx="2" fill="var(--accent)" transform="rotate(4 35 22)" />
      <rect x="38" y="10" width="4" height="29" rx="2" fill="currentColor" transform="rotate(16 40 24)" />
    </svg>
  )
}

/** 功能图标：今日运势用签筒，其余用注册表里的 emoji */
export function FeatureIcon({
  id,
  emoji,
  size = 34,
}: {
  id: string
  emoji: string
  size?: number
}) {
  if (id === 'fortune') return <SignIcon size={size} />
  return <>{emoji}</>
}
