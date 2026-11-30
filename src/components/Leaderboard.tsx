import { motion } from 'framer-motion'
import { Link } from '@/lib/router'
import { Avatar, SectionHead, Skeleton } from '@/components/ui'
import { useTop } from '@/hooks/useKudo'
import { usd } from '@/lib/format'
import { gradient, themeOf } from '@/lib/theme'
import type { Profile } from '@/lib/kudo'

function Podium({ p, rank }: { p: Profile; rank: number }) {
  const t = themeOf(p.theme)
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ type: 'spring', stiffness: 220, damping: 26, delay: rank * 0.06 }}
    >
      <Link
        to={`/u/${p.handle}`}
        className={`glass lift group relative block overflow-hidden rounded-[28px] p-5 ${rank === 0 ? 'sm:pb-9' : ''}`}
      >
        <div
          className="pointer-events-none absolute -right-10 -top-10 size-40 rounded-full opacity-70 blur-2xl transition-opacity group-hover:opacity-100"
          style={{ background: gradient(t) }}
        />
        {rank === 0 && (
          <div
            className="absolute inset-x-0 top-0 h-1"
            style={{ background: 'linear-gradient(90deg,#5fbeff,#af8ff4,#f05c6b,#ffcd83,#7ef1b3)' }}
          />
        )}
        <div className="relative">
          <div className="flex items-center justify-between">
            <Avatar handle={p.handle} name={p.name} theme={p.theme} size={52} />
            <span className="display text-5xl font-bold text-black/10">{rank + 1}</span>
          </div>
          <div className="mt-5 truncate display text-xl font-bold">{p.name || `@${p.handle}`}</div>
          <div className="truncate text-sm text-[color:var(--muted)]">@{p.handle}</div>
          <div className="mt-4 flex items-end justify-between">
            <div className="display text-2xl font-bold tabular-nums">${usd(p.received)}</div>
            <div className="text-xs text-[color:var(--subtle)]">{p.tipCount.toString()} tips</div>
          </div>
        </div>
      </Link>
    </motion.div>
  )
}

export function Leaderboard() {
  const { profiles, isLoading } = useTop()
  const list = (profiles ?? []).filter((p) => p.received > 0n)
  const podium = list.slice(0, 3)
  const rest = list.slice(3)

  return (
    <section>
      <SectionHead title="Top creators" hint="All time" />

      {isLoading && (
        <div className="grid gap-3 sm:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-44" />
          ))}
        </div>
      )}

      {!isLoading && list.length === 0 && (
        <div className="glass rounded-[28px] px-6 py-14 text-center">
          <div className="display text-2xl font-bold">Rank #1 is open</div>
          <p className="mt-1 text-sm text-[color:var(--muted)]">Claim a handle and get the first tip.</p>
        </div>
      )}

      {podium.length > 0 && (
        <div className="grid items-end gap-3 sm:grid-cols-3">
          {podium.map((p, i) => (
            <div key={p.handle} className={podium.length === 3 ? ['sm:order-2', 'sm:order-1', 'sm:order-3'][i] : ''}>
              <Podium p={p} rank={i} />
            </div>
          ))}
        </div>
      )}

      {rest.length > 0 && (
        <div className="glass mt-4 divide-y divide-[color:var(--line)] rounded-[28px] p-2">
          {rest.map((p, i) => (
            <Link
              key={p.handle}
              to={`/u/${p.handle}`}
              className="flex items-center gap-4 rounded-2xl px-4 py-3 transition-colors hover:bg-white/70"
            >
              <span className="display w-6 text-lg font-bold text-[color:var(--subtle)]">{i + 4}</span>
              <Avatar handle={p.handle} name={p.name} theme={p.theme} size={38} />
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-semibold">{p.name || `@${p.handle}`}</div>
                <div className="truncate text-xs text-[color:var(--muted)]">@{p.handle}</div>
              </div>
              <div className="display font-bold tabular-nums">${usd(p.received)}</div>
            </Link>
          ))}
        </div>
      )}
    </section>
  )
}
