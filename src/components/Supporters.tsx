import { AddrAvatar } from '@/components/ui'
import type { Supporter } from '@/hooks/useKudo'
import { shortAddr, usd } from '@/lib/format'

// Tiers in USDC base units (6 decimals): $100 / $25 / $5.
const TIERS: Array<{ min: bigint; label: string; color: string }> = [
  { min: 100_000_000n, label: 'Gold', color: '#c58a00' },
  { min: 25_000_000n, label: 'Silver', color: '#6b7a8c' },
  { min: 5_000_000n, label: 'Bronze', color: '#a0612c' },
]

function tierOf(total: bigint) {
  return TIERS.find((t) => total >= t.min)
}

export function Supporters({ list, title = 'Top supporters' }: { list: Supporter[]; title?: string }) {
  return (
    <section className="glass rounded-[28px] p-3">
      <div className="px-3 pb-2 pt-2.5">
        <span className="label">{title}</span>
      </div>
      {list.length === 0 ? (
        <div className="px-4 py-8 text-center text-sm text-[color:var(--muted)]">No supporters yet.</div>
      ) : (
        <div className="space-y-0.5">
          {list.map((s, i) => {
            const tier = tierOf(s.total)
            return (
              <div key={s.address} className="flex items-center gap-3 rounded-2xl px-3 py-2.5">
                <span className="display w-4 text-sm font-bold text-[color:var(--subtle)]">{i + 1}</span>
                <AddrAvatar address={s.address} size={34} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className="mono truncate text-[12px] text-[color:var(--ink-2)]">{shortAddr(s.address)}</span>
                    {tier && (
                      <span
                        className="rounded-full px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider"
                        style={{ color: tier.color, background: `${tier.color}1f` }}
                      >
                        {tier.label}
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-[color:var(--subtle)]">
                    {s.count} {s.count === 1 ? 'tip' : 'tips'}
                  </div>
                </div>
                <span className="display font-bold tabular-nums">${usd(s.total)}</span>
              </div>
            )
          })}
        </div>
      )}
    </section>
  )
}
