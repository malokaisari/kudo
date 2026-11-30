import { useReadContracts } from 'wagmi'
import { Flame } from 'lucide-react'
import { Link } from '@/lib/router'
import { Avatar, SectionHead } from '@/components/ui'
import { trending, type TipEvent } from '@/hooks/useKudo'
import { CHAIN_ID, KUDO_ADDRESS, exists, kudoAbi, type Profile } from '@/lib/kudo'
import { usd } from '@/lib/format'

export function Trending({ events }: { events: TipEvent[] }) {
  const hot = trending(events, 5)
  const { data } = useReadContracts({
    contracts: hot.map((h) => ({
      address: KUDO_ADDRESS,
      abi: kudoAbi,
      chainId: CHAIN_ID,
      functionName: 'profileByHandle' as const,
      args: [h.handle] as const,
    })),
    query: { enabled: !!KUDO_ADDRESS && hot.length > 0 },
  })

  if (hot.length === 0) return null

  return (
    <section>
      <SectionHead title="Trending" hint="Latest tips" icon={<Flame className="size-6 text-[#f05c6b]" />} />
      <div className="no-scrollbar -mx-4 flex gap-3 overflow-x-auto px-4 pb-2">
        {hot.map((h, i) => {
          const p = data?.[i]?.result as Profile | undefined
          const profile = exists(p) ? p : undefined
          return (
            <Link
              key={h.handle}
              to={`/u/${h.handle}`}
              className="glass lift flex w-64 shrink-0 items-center gap-3 rounded-3xl p-4"
            >
              <Avatar handle={h.handle} name={profile?.name} theme={profile?.theme ?? 0} size={46} />
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-semibold">{profile?.name || `@${h.handle}`}</div>
                <div className="text-xs text-[color:var(--muted)]">
                  {h.count} {h.count === 1 ? 'tip' : 'tips'} lately
                </div>
              </div>
              <div className="display font-bold tabular-nums">${usd(h.total)}</div>
            </Link>
          )
        })}
      </div>
    </section>
  )
}
