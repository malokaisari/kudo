import { Link } from '@/lib/router'
import { Avatar, Skeleton } from '@/components/ui'
import { useLatest } from '@/hooks/useKudo'

export function Fresh() {
  const { profiles, isLoading } = useLatest(6)

  return (
    <section className="glass rounded-[28px] p-3">
      <div className="px-3 pb-2 pt-2.5">
        <span className="label">Newest creators</span>
      </div>
      <div className="space-y-0.5">
        {isLoading && [0, 1, 2].map((i) => <Skeleton key={i} className="h-14" />)}
        {!isLoading && (profiles?.length ?? 0) === 0 && (
          <div className="px-4 py-8 text-center text-sm text-[color:var(--muted)]">Be the first to claim a handle.</div>
        )}
        {profiles?.map((p) => (
          <Link
            key={p.handle}
            to={`/u/${p.handle}`}
            className="flex items-center gap-3 rounded-2xl px-3 py-2.5 transition-colors hover:bg-white/70"
          >
            <Avatar handle={p.handle} name={p.name} theme={p.theme} size={38} />
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-semibold">{p.name || `@${p.handle}`}</div>
              <div className="truncate text-xs text-[color:var(--muted)]">@{p.handle}</div>
            </div>
            <span className="text-xs font-semibold text-[color:var(--subtle)]">View</span>
          </Link>
        ))}
      </div>
    </section>
  )
}
