import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { useReadContracts } from 'wagmi'
import { Link } from '@/lib/router'
import { Avatar, SectionHead, Skeleton } from '@/components/ui'
import { useTips, useTop, windowed } from '@/hooks/useKudo'
import { usd } from '@/lib/format'
import { gradient, themeOf } from '@/lib/theme'
import { CHAIN_ID, KUDO_ADDRESS, exists, kudoAbi, type Profile } from '@/lib/kudo'

type Period = 'day' | 'week' | 'all'
const PERIODS: Array<{ id: Period; label: string; hint: string }> = [
  { id: 'day', label: 'Today', hint: 'Last 24 hours' },
  { id: 'week', label: '7 days', hint: 'Last week' },
  { id: 'all', label: 'All time', hint: 'Since launch' },
]

interface Row {
  handle: string
  name: string
  theme: number
  total: bigint
  count: number
}

const SPECTRAL = 'linear-gradient(90deg,#5fbeff,#af8ff4,#f05c6b,#ffcd83,#7ef1b3)'

function Podium({ r, rank }: { r: Row; rank: number }) {
  const t = themeOf(r.theme)
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ type: 'spring', stiffness: 220, damping: 26, delay: rank * 0.06 }}
    >
      <Link
        to={`/u/${r.handle}`}
        className={`glass lift group relative block overflow-hidden rounded-[28px] p-5 ${rank === 0 ? 'sm:pb-9' : ''}`}
      >
        <div
          className="pointer-events-none absolute -right-10 -top-10 size-40 rounded-full opacity-70 blur-2xl transition-opacity group-hover:opacity-100"
          style={{ background: gradient(t) }}
        />
        {rank === 0 && <div className="absolute inset-x-0 top-0 h-1" style={{ background: SPECTRAL }} />}
        <div className="relative">
          <div className="flex items-center justify-between">
            <Avatar handle={r.handle} name={r.name} theme={r.theme} size={52} />
            <span className="display text-5xl font-bold text-black/10">{rank + 1}</span>
          </div>
          <div className="mt-5 truncate display text-xl font-bold">{r.name || `@${r.handle}`}</div>
          <div className="truncate text-sm text-[color:var(--muted)]">@{r.handle}</div>
          <div className="mt-4 flex items-end justify-between">
            <div className="display text-2xl font-bold tabular-nums">${usd(r.total)}</div>
            <div className="text-xs text-[color:var(--subtle)]">
              {r.count} {r.count === 1 ? 'tip' : 'tips'}
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  )
}

export function Leaderboard() {
  const [period, setPeriod] = useState<Period>('all')
  // Snapshot of "now" for the 24h / 7d windows.
  const [now] = useState(() => Math.floor(Date.now() / 1000))
  const { profiles, isLoading } = useTop()
  const { all, isLoading: tipsLoading } = useTips(undefined, 6)

  const windowedRows = useMemo(
    () => (period === 'all' ? [] : windowed(all, now - (period === 'day' ? 86_400 : 604_800), 10)),
    [all, period, now],
  )

  const { data: fetched } = useReadContracts({
    contracts: windowedRows.map((h) => ({
      address: KUDO_ADDRESS,
      abi: kudoAbi,
      chainId: CHAIN_ID,
      functionName: 'profileByHandle' as const,
      args: [h.handle] as const,
    })),
    query: { enabled: !!KUDO_ADDRESS && windowedRows.length > 0 },
  })

  const rows: Row[] = useMemo(() => {
    if (period === 'all') {
      return (profiles ?? [])
        .filter((p) => p.received > 0n)
        .map((p) => ({ handle: p.handle, name: p.name, theme: p.theme, total: p.received, count: Number(p.tipCount) }))
    }
    return windowedRows.map((h, i) => {
      const p = fetched?.[i]?.result as Profile | undefined
      return { handle: h.handle, name: exists(p) ? p.name : '', theme: exists(p) ? p.theme : 0, total: h.total, count: h.count }
    })
  }, [period, profiles, windowedRows, fetched])

  const loading = period === 'all' ? isLoading : tipsLoading
  const podium = rows.slice(0, 3)
  const rest = rows.slice(3)
  const active = PERIODS.find((p) => p.id === period) ?? PERIODS[2]

  return (
    <section>
      <SectionHead title="Top creators" hint={active.hint} />

      <div role="tablist" aria-label="Period" className="mb-6 inline-flex rounded-full bg-black/[0.05] p-1">
        {PERIODS.map((p) => (
          <button
            key={p.id}
            role="tab"
            aria-selected={period === p.id}
            onClick={() => setPeriod(p.id)}
            className="relative h-10 rounded-full px-5 text-sm font-semibold transition-colors"
            style={{ color: period === p.id ? 'var(--ink)' : 'var(--muted)' }}
          >
            {period === p.id && (
              <motion.span
                layoutId="period-pill"
                className="absolute inset-0 rounded-full bg-white shadow-[0_1px_2px_rgba(15,36,56,0.12),0_4px_12px_-4px_rgba(15,36,56,0.15)]"
                transition={{ type: 'spring', stiffness: 420, damping: 34 }}
              />
            )}
            <span className="relative">{p.label}</span>
          </button>
        ))}
      </div>

      {loading && (
        <div className="grid gap-3 sm:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-44" />
          ))}
        </div>
      )}

      {!loading && rows.length === 0 && (
        <div className="glass rounded-[28px] px-6 py-14 text-center">
          <div className="display text-2xl font-bold">{period === 'all' ? 'Rank #1 is open' : 'No tips in this window'}</div>
          <p className="mt-1 text-sm text-[color:var(--muted)]">
            {period === 'all' ? 'Claim a handle and get the first tip.' : 'Check All time, or be the first.'}
          </p>
        </div>
      )}

      {podium.length > 0 && (
        <div className="grid items-end gap-3 sm:grid-cols-3">
          {podium.map((r, i) => (
            <div key={r.handle} className={podium.length === 3 ? ['sm:order-2', 'sm:order-1', 'sm:order-3'][i] : ''}>
              <Podium r={r} rank={i} />
            </div>
          ))}
        </div>
      )}

      {rest.length > 0 && (
        <div className="glass mt-4 divide-y divide-[color:var(--line)] rounded-[28px] p-2">
          {rest.map((r, i) => (
            <Link
              key={r.handle}
              to={`/u/${r.handle}`}
              className="flex items-center gap-4 rounded-2xl px-4 py-3 transition-colors hover:bg-black/[0.03]"
            >
              <span className="display w-6 text-lg font-bold text-[color:var(--subtle)]">{i + 4}</span>
              <Avatar handle={r.handle} name={r.name} theme={r.theme} size={38} />
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-semibold">{r.name || `@${r.handle}`}</div>
                <div className="truncate text-xs text-[color:var(--muted)]">@{r.handle}</div>
              </div>
              <div className="display font-bold tabular-nums">${usd(r.total)}</div>
            </Link>
          ))}
        </div>
      )}
    </section>
  )
}
