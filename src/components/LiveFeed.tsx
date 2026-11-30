import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'
import { Link } from '@/lib/router'
import { AddrAvatar, Skeleton } from '@/components/ui'
import { useTips } from '@/hooks/useKudo'
import { shortAddr, timeAgo, usd } from '@/lib/format'
import { CHAIN_ID } from '@/lib/kudo'
import { buildTxExplorerUrl } from '@/onchain-facts'

interface Props {
  handle?: string
  limit?: number
  title?: string
  compact?: boolean
}

export function LiveFeed({ handle, limit = 6, title = 'Live', compact = false }: Props) {
  const { tips, isLoading } = useTips(handle, limit)

  return (
    <section className="glass rounded-[28px] p-3">
      <div className="flex items-center justify-between px-3 pb-2 pt-2.5">
        <div className="flex items-center gap-2">
          <span className="pulse-dot size-2 rounded-full bg-[color:var(--success)]" />
          <span className="label">{title}</span>
        </div>
        <span className="mono text-[11px] text-[color:var(--subtle)]">Arc Testnet</span>
      </div>

      <div className="space-y-1">
        {isLoading &&
          Array.from({ length: Math.min(limit, 4) }).map((_, i) => <Skeleton key={i} className="h-[62px]" />)}

        {!isLoading && tips.length === 0 && (
          <div className="px-1 pb-2">
            {[1, 0.6, 0.3].map((o) => (
              <div
                key={o}
                aria-hidden
                style={{ opacity: o }}
                className="mb-1.5 flex items-center gap-3 rounded-2xl border border-dashed border-[color:var(--line-strong)] px-3 py-3"
              >
                <div className="size-9 rounded-xl bg-black/[0.05]" />
                <div className="flex-1 space-y-1.5">
                  <div className="h-2.5 w-24 rounded-full bg-black/[0.08]" />
                  <div className="h-2 w-36 rounded-full bg-black/[0.05]" />
                </div>
                <div className="h-3 w-10 rounded-full bg-black/[0.08]" />
              </div>
            ))}
            <p className="pt-3 text-center text-sm text-[color:var(--muted)]">The first tip lands here.</p>
          </div>
        )}

        <AnimatePresence initial={false}>
          {tips.map((t) => (
            <motion.div
              key={t.id}
              layout
              initial={{ opacity: 0, y: -14, scale: 0.98, backgroundColor: 'rgba(126,241,179,0.38)' }}
              animate={{ opacity: 1, y: 0, scale: 1, backgroundColor: 'rgba(255,255,255,0)' }}
              exit={{ opacity: 0 }}
              transition={{
                type: 'spring',
                stiffness: 320,
                damping: 30,
                backgroundColor: { duration: 1.6, ease: 'easeOut' },
              }}
              className="group flex items-center gap-3 rounded-2xl px-3 py-3 transition-colors hover:bg-white/70"
            >
              <AddrAvatar address={t.from} size={compact ? 32 : 38} />
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline gap-1.5 text-sm">
                  <span className="mono text-[12px] text-[color:var(--muted)]">{shortAddr(t.from)}</span>
                  {t.time !== undefined && (
                    <span className="text-[11px] text-[color:var(--subtle)]">{timeAgo(t.time)}</span>
                  )}
                  {!handle && (
                    <>
                      <span className="text-[color:var(--subtle)]">to</span>
                      <Link to={`/u/${t.handle}`} className="truncate font-semibold hover:underline">
                        @{t.handle}
                      </Link>
                    </>
                  )}
                </div>
                {t.message && <p className="truncate text-[13px] text-[color:var(--ink-2)]">{t.message}</p>}
              </div>
              <div className="flex items-center gap-1.5">
                <span className="display text-base font-bold tabular-nums">${usd(t.amount)}</span>
                <a
                  href={buildTxExplorerUrl(CHAIN_ID, t.tx)}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="View transaction"
                  className="rounded-full p-1 text-[color:var(--subtle)] opacity-0 transition-opacity hover:text-[color:var(--ink)] group-hover:opacity-100 focus:opacity-100"
                >
                  <ArrowUpRight className="size-3.5" />
                </a>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </section>
  )
}
