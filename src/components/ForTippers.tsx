import { ArrowRight, MessageSquareText, ReceiptText, UserRoundX, Zap } from 'lucide-react'
import { SectionHead } from '@/components/ui'

const POINTS = [
  { Icon: UserRoundX, title: 'No account', text: 'Connect a wallet and tip. Nothing to sign up for.' },
  { Icon: MessageSquareText, title: 'Say something', text: 'Pick an amount and leave a short note with it.' },
  { Icon: Zap, title: 'Fast on Arc', text: 'Blocks land in about half a second, and fees are paid in USDC.' },
  { Icon: ReceiptText, title: 'Public receipts', text: 'Every tip is recorded onchain with a link you can open.' },
]

export function ForTippers() {
  const toTop = () => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    document.getElementById('top-creators')?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })
  }

  return (
    <section id="for-tippers" className="scroll-mt-24">
      <SectionHead title="For tippers" hint="Show love" />
      <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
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
        <div className="glass flex flex-col justify-between rounded-[32px] p-7">
          <div>
            <div className="display text-4xl font-bold leading-[1.05]">Find someone to back.</div>
            <p className="mt-3 max-w-xs text-pretty text-[color:var(--muted)]">
              Search a handle, or start with the top creators.
            </p>
          </div>
          <button
            type="button"
            onClick={toTop}
            className="btn-primary mt-10 flex h-12 w-fit items-center gap-2 rounded-2xl px-5 text-sm font-semibold"
          >
            See top creators <ArrowRight className="size-4" />
          </button>
        </div>
      </div>
    </section>
  )
}
