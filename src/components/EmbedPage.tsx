import { Avatar, Skeleton } from '@/components/ui'
import { TipCard } from '@/components/TipCard'
import { useProfile } from '@/hooks/useKudo'

/** Bare tip widget for iframes. No header, no navigation. */
export function EmbedPage({ handle }: { handle: string }) {
  const { profile, isLoading } = useProfile(handle)

  return (
    <div className="canvas min-h-dvh p-3">
      {isLoading && <Skeleton className="h-96" />}
      {!isLoading && !profile && (
        <div className="px-4 py-16 text-center text-sm text-[color:var(--muted)]">@{handle} not found.</div>
      )}
      {profile && (
        <div className="mx-auto max-w-sm space-y-3">
          <div className="flex items-center gap-3 px-1">
            <Avatar handle={profile.handle} name={profile.name} theme={profile.theme} size={44} />
            <div className="min-w-0">
              <div className="display truncate text-lg font-bold">{profile.name || `@${profile.handle}`}</div>
              <div className="truncate text-xs text-[color:var(--muted)]">@{profile.handle}</div>
            </div>
          </div>
          <TipCard profile={profile} />
        </div>
      )}
    </div>
  )
}
