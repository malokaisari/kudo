import { Suspense, lazy, useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowLeft, QrCode } from 'lucide-react'
import { Supporters } from '@/components/Supporters'
import { Avatar, Count, Skeleton } from '@/components/ui'
import { TipCard } from '@/components/TipCard'
import { LiveFeed } from '@/components/LiveFeed'
import { ShareBar } from '@/components/ShareBar'
import { topSupporters, useProfile, useTips } from '@/hooks/useKudo'
import { Link, navigate } from '@/lib/router'
import { gradient, themeOf } from '@/lib/theme'
import { toNumber } from '@/lib/format'

const ShareCard = lazy(() => import('@/components/ShareCard').then((m) => ({ default: m.ShareCard })))

export function ProfilePage({ handle }: { handle: string }) {
  const { profile, isLoading, refetch, valid } = useProfile(handle)
  const { all } = useTips(valid ? handle : undefined, 8)
  const [sharing, setSharing] = useState(false)

  if (isLoading) {
    return (
      <div className="mx-auto grid max-w-5xl gap-4 px-4 pt-10 lg:grid-cols-[1.1fr_1fr]">
        <Skeleton className="h-96" />
        <Skeleton className="h-96" />
      </div>
    )
  }

  if (!profile) {
    return (
      <div className="mx-auto max-w-md px-4 pt-24 text-center">
        <div className="display text-6xl font-bold">@{valid ? handle : '?'}</div>
        <p className="mt-3 text-[color:var(--muted)]">{valid ? 'Nobody here yet.' : 'Not a valid handle.'}</p>
        {valid && (
          <button
            onClick={() => navigate(`/me?handle=${handle}`)}
            className="btn-primary mt-8 h-12 rounded-2xl px-7 text-sm font-semibold"
          >
            Claim it
          </button>
        )}
      </div>
    )
  }

  const t = themeOf(profile.theme)

  return (
    <div className="mx-auto max-w-5xl px-4 pb-24 pt-6">
      <Link to="/" className="mb-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[color:var(--muted)] hover:text-[color:var(--ink)]">
        <ArrowLeft className="size-4" /> Back
      </Link>

      <div className="grid items-start gap-4 lg:grid-cols-[1.1fr_1fr]">
        <div className="space-y-4">
          <motion.section
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 220, damping: 26 }}
            className="glass overflow-hidden rounded-[32px]"
          >
            <div
              className="grain relative h-40"
              style={{
                background: `radial-gradient(420px 180px at 85% -10%, rgba(255,255,255,0.75), transparent 70%), radial-gradient(300px 200px at 0% 110%, ${t.to}99, transparent 70%), ${gradient(t, 120)}`,
              }}
            />
            <div className="px-6 pb-6">
              <div className="-mt-10 ring-4 ring-white/80" style={{ width: 80, borderRadius: 28 }}>
                <Avatar handle={profile.handle} name={profile.name} theme={profile.theme} size={80} />
              </div>
              <h1 className="display mt-4 text-4xl font-bold">{profile.name || `@${profile.handle}`}</h1>
              <div className="text-[color:var(--muted)]">@{profile.handle}</div>
              {profile.bio && <p className="mt-3 max-w-md text-pretty text-[color:var(--ink-2)]">{profile.bio}</p>}

              <div className="mt-6 grid grid-cols-3 gap-3">
                <div className="inner rounded-2xl p-4">
                  <div className="label">Received</div>
                  <div className="display mt-1 truncate text-2xl font-bold sm:text-3xl">
                    <Count value={toNumber(profile.received)} />
                  </div>
                </div>
                <div className="inner rounded-2xl p-4">
                  <div className="label">Tips</div>
                  <div className="display mt-1 truncate text-2xl font-bold sm:text-3xl">
                    <Count value={Number(profile.tipCount)} prefix="" digits={0} />
                  </div>
                </div>
                <div className="inner rounded-2xl p-4">
                  <div className="label">Fans</div>
                  <div className="display mt-1 truncate text-2xl font-bold sm:text-3xl tabular-nums">
                    {new Set(all.map((t) => t.from)).size}
                  </div>
                </div>
              </div>

              <div className="mt-4 flex items-center gap-2">
                <div className="min-w-0 flex-1">
                  <ShareBar handle={profile.handle} />
                </div>
                <button
                  onClick={() => setSharing(true)}
                  aria-label="Open share card"
                  className="inner flex size-11 shrink-0 items-center justify-center rounded-2xl transition-colors hover:bg-white"
                >
                  <QrCode className="size-4" />
                </button>
              </div>
            </div>
          </motion.section>

          <LiveFeed handle={profile.handle} limit={8} title="Recent tips" compact />
          <Supporters list={topSupporters(all, 5)} />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 220, damping: 26, delay: 0.08 }}
          className="lg:sticky lg:top-24"
        >
          <TipCard profile={profile} onTipped={() => void refetch()} />
        </motion.div>
      </div>
      {sharing && (
        <Suspense fallback={null}>
          <ShareCard open={sharing} onClose={() => setSharing(false)} profile={profile} />
        </Suspense>
      )}
    </div>
  )
}
