import { Suspense, lazy, useState } from 'react'
import { motion } from 'framer-motion'
import { QrCode } from 'lucide-react'
import { useAccount } from 'wagmi'
import { toast } from 'sonner'
import { EarningsChart } from '@/components/EarningsChart'
import { EmbedCode } from '@/components/EmbedCode'
import { SentTips } from '@/components/SentTips'
import { Supporters } from '@/components/Supporters'
import { ProfileForm, type FormValues } from '@/components/ProfileForm'
import { LiveFeed } from '@/components/LiveFeed'
import { ShareBar } from '@/components/ShareBar'
import { ActionButton } from '@/components/ActionButton'
import { Avatar, Count, Skeleton } from '@/components/ui'
import { topSupporters, useMyProfile, useTips } from '@/hooks/useKudo'
import { useSend } from '@/hooks/useSend'
import { Link } from '@/lib/router'
import { KUDO_ADDRESS, kudoAbi, normalizeHandle } from '@/lib/kudo'
import { isRejected, parseError } from '@/lib/errors'
import { toNumber } from '@/lib/format'

const ShareCard = lazy(() => import('@/components/ShareCard').then((m) => ({ default: m.ShareCard })))

export function MePage() {
  const { isConnected } = useAccount()
  const { profile, isLoading, refetch } = useMyProfile()
  const { all } = useTips(profile?.handle, 8)
  const send = useSend()
  const [busy, setBusy] = useState(false)
  const [sharing, setSharing] = useState(false)

  const preset = normalizeHandle(new URLSearchParams(window.location.search).get('handle') ?? '')

  const claim = async (v: FormValues) => {
    if (!KUDO_ADDRESS) return
    setBusy(true)
    try {
      await send({ address: KUDO_ADDRESS, abi: kudoAbi, functionName: 'claim', args: [v.handle, v.name.trim(), v.bio.trim(), v.theme] })
      await refetch()
      toast.success(`@${v.handle} is yours`)
    } catch (e) {
      if (!isRejected(e)) toast.error(parseError(e))
    } finally {
      setBusy(false)
    }
  }

  const save = async (v: FormValues) => {
    if (!KUDO_ADDRESS) return
    setBusy(true)
    try {
      await send({ address: KUDO_ADDRESS, abi: kudoAbi, functionName: 'updateProfile', args: [v.name.trim(), v.bio.trim(), v.theme] })
      await refetch()
      toast.success('Saved')
    } catch (e) {
      if (!isRejected(e)) toast.error(parseError(e))
    } finally {
      setBusy(false)
    }
  }

  if (!isConnected) {
    return (
      <div className="mx-auto max-w-md px-4 pt-24 text-center">
        <h1 className="display text-5xl font-bold">Your page</h1>
        <p className="mb-8 mt-3 text-[color:var(--muted)]">Connect to claim your handle.</p>
        <ActionButton label="Connect wallet" onClick={() => undefined} />
      </div>
    )
  }

  if (isLoading) {
    return (
      <div className="mx-auto max-w-4xl px-4 pt-12">
        <Skeleton className="h-96" />
      </div>
    )
  }

  if (!profile) {
    return (
      <div className="mx-auto max-w-4xl px-4 pb-24 pt-10">
        <h1 className="display mb-6 text-5xl font-bold">Claim your handle</h1>
        <ProfileForm
          mode="claim"
          busy={busy}
          initial={{ handle: preset, name: '', bio: '', theme: 0 }}
          onSubmit={(v) => void claim(v)}
        />
        <div className="mt-4 max-w-xl">
          <SentTips />
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-4xl px-4 pb-24 pt-10">
      <motion.section
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass mb-4 rounded-[32px] p-6"
      >
        <div className="flex flex-wrap items-center gap-4">
          <Avatar handle={profile.handle} name={profile.name} theme={profile.theme} size={64} />
          <div className="min-w-0 flex-1">
            <h1 className="display truncate text-3xl font-bold">{profile.name || `@${profile.handle}`}</h1>
            <Link to={`/u/${profile.handle}`} className="text-sm text-[color:var(--muted)] hover:underline">
              @{profile.handle}
            </Link>
          </div>
          <div className="text-right">
            <div className="label">Earned</div>
            <div className="display text-4xl font-bold">
              <Count value={toNumber(profile.received)} />
            </div>
          </div>
        </div>
        <div className="mt-5 flex items-center gap-2">
          <div className="min-w-0 flex-1">
            <ShareBar handle={profile.handle} />
          </div>
          <button
            onClick={() => setSharing(true)}
            className="btn-primary flex h-11 shrink-0 items-center gap-2 rounded-2xl px-4 text-sm font-semibold"
          >
            <QrCode className="size-4" /> Card
          </button>
        </div>
      </motion.section>

      <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-4">
          <section className="glass rounded-[32px] p-6">
            <div className="mb-2 flex items-end justify-between">
              <span className="label">Earnings</span>
              <span className="text-xs text-[color:var(--subtle)]">
                {profile.tipCount.toString()} {profile.tipCount === 1n ? 'tip' : 'tips'}
              </span>
            </div>
            <EarningsChart events={all} theme={profile.theme} />
          </section>
          <ProfileForm
            key={`${profile.name}|${profile.bio}|${profile.theme}`}
            mode="edit"
            busy={busy}
            initial={{ handle: profile.handle, name: profile.name, bio: profile.bio, theme: profile.theme }}
            onSubmit={(v) => void save(v)}
          />
        </div>
        <div className="space-y-4">
          <LiveFeed handle={profile.handle} limit={8} title="Tips for you" compact />
          <Supporters list={topSupporters(all, 5)} />
          <SentTips />
          <EmbedCode handle={profile.handle} />
        </div>
      </div>
      {sharing && (
        <Suspense fallback={null}>
          <ShareCard open={sharing} onClose={() => setSharing(false)} profile={profile} />
        </Suspense>
      )}
    </div>
  )
}
