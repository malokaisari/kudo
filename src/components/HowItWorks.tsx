import { AtSign, Share2, Wallet } from 'lucide-react'
import { SectionHead } from '@/components/ui'

const STEPS = [
  { n: '01', title: 'Claim', text: 'Pick a handle. It is yours for good.', Icon: AtSign },
  { n: '02', title: 'Share', text: 'Post your link or download the card.', Icon: Share2 },
  { n: '03', title: 'Get paid', text: 'USDC lands in your wallet, instantly.', Icon: Wallet },
]

export function HowItWorks() {
  return (
    <section id="how-it-works" className="scroll-mt-24">
      <SectionHead title="Three steps" hint="No signup" />
      <div className="grid gap-4 md:grid-cols-3">
        {STEPS.map(({ n, title, text, Icon }) => (
          <div key={n} className="glass lift relative overflow-hidden rounded-[28px] p-6">
            <span className="display pointer-events-none absolute -right-2 -top-4 select-none text-[110px] font-bold leading-none text-black/[0.04]">
              {n}
            </span>
            <div className="relative">
              <div className="flex size-11 items-center justify-center rounded-2xl bg-[color:var(--accent)] text-white">
                <Icon className="size-5" />
              </div>
              <div className="display mt-8 text-2xl font-bold">{title}</div>
              <p className="mt-1.5 text-pretty text-[color:var(--muted)]">{text}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
