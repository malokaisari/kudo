import { useId, useMemo } from 'react'
import type { TipEvent } from '@/hooks/useKudo'
import { toNumber } from '@/lib/format'
import { themeOf } from '@/lib/theme'

const W = 600
const H = 160
const PAD = 8

export function EarningsChart({ events, theme }: { events: TipEvent[]; theme: number }) {
  const id = useId()
  const t = themeOf(theme)

  const points = useMemo(() => {
    const out: Array<{ x: number; y: number }> = []
    let sum = 0n
    for (let i = events.length - 1, x = 0; i >= 0; i--, x++) {
      sum += events[i].amount
      out.push({ x, y: toNumber(sum) })
    }
    return out
  }, [events])

  if (points.length < 2) {
    return (
      <div className="flex h-[160px] items-center justify-center rounded-2xl text-sm text-[color:var(--muted)]">
        Your curve shows up after two tips.
      </div>
    )
  }

  const max = Math.max(...points.map((p) => p.y)) || 1
  const sx = (x: number) => PAD + (x / (points.length - 1)) * (W - PAD * 2)
  const sy = (y: number) => H - PAD - (y / max) * (H - PAD * 2 - 8)
  const line = points.map((p, i) => `${i === 0 ? 'M' : 'L'}${sx(p.x).toFixed(1)},${sy(p.y).toFixed(1)}`).join(' ')
  const area = `${line} L${sx(points.length - 1)},${H} L${sx(0)},${H} Z`
  const last = points[points.length - 1]

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-[160px] w-full overflow-visible" role="img" aria-label="Cumulative earnings">
      <defs>
        <linearGradient id={`${id}-fill`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor={t.from} stopOpacity="0.45" />
          <stop offset="100%" stopColor={t.to} stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${id}-stroke`} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0%" stopColor={t.from} />
          <stop offset="100%" stopColor={t.to} />
        </linearGradient>
      </defs>
      <path d={area} fill={`url(#${id}-fill)`} />
      <path
        d={line}
        pathLength={1}
        className="draw-line"
        fill="none"
        stroke={`url(#${id}-stroke)`}
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx={sx(last.x)} cy={sy(last.y)} r="5" fill="#fff" stroke={t.to} strokeWidth="3" />
    </svg>
  )
}
