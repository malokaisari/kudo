import { ArrowRight, BarChart3, Link2, Lock, Wallet } from 'lucide-react'
import { Link } from '@/lib/router'
import { SectionHead } from '@/components/ui'

const POINTS = [
  { Icon: Link2, title: 'One link', text: 'A page, a QR card and an embed, all from your handle.' },
  { Icon: Wallet, title: 'Paid directly', text: 'USDC lands in your wallet. No platform fee, no payout wait.' },
  { Icon: BarChart3, title: 'Know your fans', text: 'Earnings, supporters and a live alert for every tip.' },
  { Icon: Lock, title: 'Yours for good', text: 'Your handle is permanent and tied to your wallet.' },
]

export function ForCreators() {
  return (
    <section id="for-creators" className="scroll-mt-24">
      <SectionHead title="For creators" hint="Get paid" />
      <div className="grid gap-4 lg:grid-cols-[1fr_1.4fr]">
        <div className="dark-card flex flex-col justify-between rounded-[32px] p-7">
          <div>
            <div className="display text-4xl font-bold leading-[1.05]">Your name is your link.</div>
            <p className="mt-3 max-w-xs text-pretty text-white/70">Claim it once. Share it anywhere.</p>
          </div>
          <Link
            to="/me"
            className="mt-10 flex h-12 w-fit items-center gap-2 rounded-2xl bg-white px-5 text-sm font-semibold text-[#0f2438] transition-transform hover:-translate-y-0.5 active:scale-[0.98]"
          >
            Claim your handle <ArrowRight className="size-4" />
          </Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {POINTS.map(({ Icon, title, text }) => (
            <div key={title} className="glass lift rounded-[28px] p-6">
              <div className="flex size-10 items-center justify-center rounded-xl bg-black/[0.05]">
                <Icon className="size-5" />
              </div>
              <div className="display mt-5 text-xl font-bold">{title}</div>
              <p className="mt-1 text-pretty text-sm text-[color:var(--muted)]">{text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
