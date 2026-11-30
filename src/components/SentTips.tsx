import { ArrowUpRight } from 'lucide-react'
import { useAccount } from 'wagmi'
import { Link } from '@/lib/router'
import { Skeleton } from '@/components/ui'
import { useSentTips, useSentTotal } from '@/hooks/useKudo'
import { timeAgo, usd } from '@/lib/format'
import { CHAIN_ID } from '@/lib/kudo'
import { buildTxExplorerUrl } from '@/onchain-facts'

export function SentTips() {
  const { address } = useAccount()
  const { tips, isLoading } = useSentTips(address, 8)
  const total = useSentTotal(address)

  return (
    <section className="glass rounded-[28px] p-3">
      <div className="flex items-center justify-between px-3 pb-2 pt-2.5">
        <span className="label">Tips you sent</span>
        {total !== undefined && <span className="display text-sm font-bold tabular-nums">${usd(total)}</span>}
      </div>
      <div className="space-y-1">
        {isLoading && [0, 1].map((i) => <Skeleton key={i} className="h-14" />)}
        {!isLoading && tips.length === 0 && (
          <div className="px-4 py-8 text-center text-sm text-[color:var(--muted)]">Nothing sent yet.</div>
        )}
        {tips.map((t) => (
          <div key={t.id} className="group flex items-center gap-3 rounded-2xl px-3 py-2.5 hover:bg-white/70">
            <div className="min-w-0 flex-1">
              <Link to={`/u/${t.handle}`} className="truncate text-sm font-semibold hover:underline">
                @{t.handle}
              </Link>
              <div className="truncate text-xs text-[color:var(--subtle)]">
                {t.time !== undefined && `${timeAgo(t.time)}${t.message ? ' · ' : ''}`}
                {t.message}
              </div>
            </div>
            <span className="display font-bold tabular-nums">${usd(t.amount)}</span>
            <a
              href={buildTxExplorerUrl(CHAIN_ID, t.tx)}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="View transaction"
              className="rounded-full p-1 text-[color:var(--subtle)] opacity-0 hover:text-[color:var(--ink)] group-hover:opacity-100 focus:opacity-100"
            >
              <ArrowUpRight className="size-3.5" />
            </a>
          </div>
        ))}
      </div>
    </section>
  )
}
