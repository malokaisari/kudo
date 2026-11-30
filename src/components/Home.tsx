import { useState, type ReactNode } from 'react'
import { ArrowDown } from 'lucide-react'
import { ClaimBox } from '@/components/ClaimBox'
import { HeroPreview } from '@/components/HeroPreview'
import { Ticker } from '@/components/Ticker'
import { HowItWorks } from '@/components/HowItWorks'
import { ForCreators } from '@/components/ForCreators'
import { ForTippers } from '@/components/ForTippers'
import { Faq } from '@/components/Faq'
import { LiveFeed } from '@/components/LiveFeed'
import { Leaderboard } from '@/components/Leaderboard'
import { Fresh } from '@/components/Fresh'
import { Footer } from '@/components/Footer'
import { Count, SectionHead, Skeleton } from '@/components/ui'
import { Supporters } from '@/components/Supporters'
import { topSupporters, useStats, useTips } from '@/hooks/useKudo'
import { toNumber } from '@/lib/format'
import { KUDO_ADDRESS, normalizeHandle } from '@/lib/kudo'

function Stat({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="min-w-0">
      <div className="display text-3xl font-bold sm:text-4xl">{children}</div>
      <div className="label mt-1">{label}</div>
    </div>
  )
}

function scrollToHow() {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  document.getElementById('how-it-works')?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })
}

export function Home() {
  const { volume, tips, creators, isLoading } = useStats()
  const { all } = useTips(undefined, 6)
  const [draft, setDraft] = useState('')

  return (
    <>
      <div className="mx-auto max-w-6xl px-4">
        <section className="grid items-center gap-14 pb-20 pt-10 lg:grid-cols-[1.1fr_0.9fr] lg:pt-20">
          <div className="enter">
            <div className="glass mb-7 inline-flex items-center gap-2 rounded-full py-1.5 pl-3 pr-4">
              <span className="pulse-dot size-2 rounded-full bg-[color:var(--success)]" />
              <span className="text-xs font-semibold">Live on Arc</span>
            </div>

            <h1 className="display text-balance text-[clamp(3.4rem,9.5vw,7rem)] font-bold leading-[0.9]">
              Get tipped
              <br />
              in{' '}
              <span className="relative inline-block">
                USDC
                <span
                  className="absolute -bottom-1 left-0 h-[7px] w-full rounded-full"
                  style={{ background: 'linear-gradient(90deg,#5fbeff,#af8ff4,#f05c6b,#ffcd83,#7ef1b3)' }}
                />
              </span>
              .
            </h1>

            <p className="mt-6 max-w-sm text-pretty text-lg text-[color:var(--muted)]">One link. Instant. No fees.</p>

            <div className="mt-9">
              <ClaimBox value={draft} onChange={setDraft} />
            </div>

            <button
              type="button"
              onClick={scrollToHow}
              className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-full px-1 text-sm font-semibold text-[color:var(--muted)] transition-colors hover:text-[color:var(--ink)]"
            >
              See how tipping works <ArrowDown className="size-4" />
            </button>

            <div className="mt-8 grid max-w-md grid-cols-3 gap-4 border-t border-[color:var(--line)] pt-6 sm:gap-10">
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
            </div>
          </div>

          <div className="enter">
            <HeroPreview handle={normalizeHandle(draft)} />
          </div>
        </section>
      </div>

      <Ticker />

      <div className="mx-auto max-w-6xl px-4">
        {!KUDO_ADDRESS && (
          <div className="glass mt-12 rounded-3xl p-6 text-sm">Contract address missing. Set VITE_KUDO_ADDRESS.</div>
        )}

        <div className="space-y-24 pb-24 pt-24">
          <HowItWorks />
          <ForCreators />
          <ForTippers />
          <div id="top-creators" className="scroll-mt-24">
            <Leaderboard />
          </div>
          <section>
            <SectionHead title="Community" hint="Live from Arc" />
            <div className="grid gap-4 lg:grid-cols-3">
              <LiveFeed limit={6} />
              <Supporters list={topSupporters(all, 5)} title="Biggest fans" />
              <Fresh />
            </div>
          </section>
          <Faq />
        </div>
      </div>
      <Footer />
    </>
  )
}
