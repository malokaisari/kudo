import type { ReactNode } from 'react'
import { motion } from 'framer-motion'
import { ClaimBox } from '@/components/ClaimBox'
import { LiveFeed } from '@/components/LiveFeed'
import { Leaderboard } from '@/components/Leaderboard'
import { Fresh } from '@/components/Fresh'
import { Footer } from '@/components/Footer'
import { Count, SectionHead, Skeleton } from '@/components/ui'
import { Supporters } from '@/components/Supporters'
import { Trending } from '@/components/Trending'
import { topSupporters, useStats, useTips } from '@/hooks/useKudo'
import { toNumber } from '@/lib/format'
import { KUDO_ADDRESS } from '@/lib/kudo'

const rise = (i: number) => ({
  initial: { opacity: 0, y: 18 },
  animate: { opacity: 1, y: 0 },
  transition: { type: 'spring' as const, stiffness: 220, damping: 28, delay: 0.07 * i },
})

function Stat({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="min-w-0">
      <div className="display text-3xl font-bold sm:text-4xl">{children}</div>
      <div className="label mt-1">{label}</div>
    </div>
  )
}

export function Home() {
  const { volume, tips, creators, isLoading } = useStats()
  const { all } = useTips(undefined, 6)

  return (
    <>
      <div className="mx-auto max-w-6xl px-4">
        <section className="grid items-center gap-12 pb-24 pt-10 lg:grid-cols-[1.15fr_1fr] lg:pt-20">
          <div>
            <motion.div {...rise(0)} className="glass mb-7 inline-flex items-center gap-2 rounded-full py-1.5 pl-3 pr-4">
              <span className="pulse-dot size-2 rounded-full bg-[color:var(--success)]" />
              <span className="text-xs font-semibold">Live on Arc</span>
            </motion.div>

            <motion.h1
              {...rise(1)}
              className="display text-balance text-[clamp(3.2rem,9vw,6.6rem)] font-bold leading-[0.92]"
            >
              Get tipped
              <br />
              in{' '}
              <span className="relative inline-block">
                USDC
                <span
                  className="absolute -bottom-1 left-0 h-[6px] w-full rounded-full"
                  style={{ background: 'linear-gradient(90deg,#5fbeff,#af8ff4,#f05c6b,#ffcd83,#7ef1b3)' }}
                />
              </span>
              .
            </motion.h1>

            <motion.p {...rise(2)} className="mt-6 max-w-sm text-pretty text-lg text-[color:var(--muted)]">
              One link. Instant. No fees.
            </motion.p>

            <motion.div {...rise(3)} className="mt-9">
              <ClaimBox />
            </motion.div>

            <motion.div
              {...rise(4)}
              className="mt-12 grid max-w-md grid-cols-3 gap-4 border-t border-[color:var(--line)] pt-6 sm:gap-10"
            >
              <Stat label="Volume">
                {isLoading || volume === undefined ? (
                  <Skeleton className="h-9 w-20" />
                ) : (
                  <Count value={toNumber(volume)} digits={0} />
                )}
              </Stat>
              <Stat label="Tips">
                {isLoading || tips === undefined ? (
                  <Skeleton className="h-9 w-12" />
                ) : (
                  <Count value={Number(tips)} prefix="" digits={0} />
                )}
              </Stat>
              <Stat label="Creators">
                {isLoading || creators === undefined ? (
                  <Skeleton className="h-9 w-12" />
                ) : (
                  <Count value={Number(creators)} prefix="" digits={0} />
                )}
              </Stat>
            </motion.div>
          </div>

          <motion.div {...rise(3)} className="relative">
            <div
              className="pointer-events-none absolute -inset-6 -z-10 rounded-[48px] opacity-60 blur-3xl"
              style={{
                background:
                  'linear-gradient(135deg, rgba(95,190,255,0.35), rgba(175,143,244,0.3), rgba(255,205,131,0.35))',
              }}
            />
            <LiveFeed limit={6} />
          </motion.div>
        </section>

        {!KUDO_ADDRESS && (
          <div className="glass mb-12 rounded-3xl p-6 text-sm">Contract address missing. Set VITE_KUDO_ADDRESS.</div>
        )}

        <div className="space-y-24 pb-24">
          <Trending events={all} />
          <Leaderboard />
          <section>
            <SectionHead title="Community" hint="Live from Arc" />
            <div className="grid gap-4 md:grid-cols-2">
              <Supporters list={topSupporters(all, 5)} title="Biggest fans" />
              <Fresh />
            </div>
          </section>
        </div>
      </div>
      <Footer />
    </>
  )
}
