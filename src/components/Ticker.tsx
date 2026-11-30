import { AddrAvatar } from '@/components/ui'
import { useTips } from '@/hooks/useKudo'
import { shortAddr, usd } from '@/lib/format'

/** Full-width strip of the latest real tips. */
export function Ticker() {
  const { tips, isLoading } = useTips(undefined, 14)

  if (isLoading) return <div className="h-14 border-y border-[color:var(--line)]" />

  if (tips.length === 0) {
    return (
      <div className="border-y border-[color:var(--line)]">
        <div className="mx-auto flex h-14 max-w-6xl items-center gap-2.5 px-4 text-sm text-[color:var(--muted)]">
          <span className="pulse-dot size-2 rounded-full bg-[color:var(--success)]" />
          Waiting for the first tip on Arc.
        </div>
      </div>
    )
  }

  // Repeat short lists so the loop always fills the screen, then double it for a seamless wrap.
  const reps = Math.max(1, Math.ceil(8 / tips.length))
  const row = Array.from({ length: reps }, () => tips).flat()

  return (
    <div className="marquee overflow-hidden border-y border-[color:var(--line)]" aria-label="Latest tips">
      <div className="marquee-track py-3.5">
        {[0, 1].map((copy) => (
          <div key={copy} className="flex shrink-0 items-center" aria-hidden={copy === 1}>
            {row.map((t, i) => (
              <div key={`${copy}-${i}-${t.id}`} className="flex shrink-0 items-center gap-2.5 px-6 text-sm">
                <AddrAvatar address={t.from} size={24} />
                <span className="mono text-[12px] text-[color:var(--muted)]">{shortAddr(t.from)}</span>
                <span className="text-[color:var(--subtle)]">tipped</span>
                <span className="font-semibold">@{t.handle}</span>
                <span className="display font-bold tabular-nums">${usd(t.amount)}</span>
                <span className="ml-4 size-1 rounded-full bg-[color:var(--line-strong)]" />
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}
