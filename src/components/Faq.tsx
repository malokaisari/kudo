import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { SectionHead } from '@/components/ui'

const ITEMS: Array<{ q: string; a: string }> = [
  {
    q: 'Does Kudo take a fee?',
    a: 'No. A tip goes straight from your wallet to the creator in one transaction. You only pay the small Arc network fee.',
  },
  {
    q: 'Do I need another token for gas?',
    a: 'No. On Arc, network fees are paid in USDC, the same balance you tip with.',
  },
  {
    q: 'Who holds the money?',
    a: 'Nobody. Kudo never holds funds. The contract moves USDC from the tipper to the creator and keeps a public record.',
  },
  {
    q: 'Is my handle permanent?',
    a: 'Yes. A handle belongs to one wallet for good. You can change your name, bio and color at any time.',
  },
  {
    q: 'Which network is this?',
    a: 'Arc Testnet, so only test USDC is used. Grab some from the Circle faucet to try it.',
  },
  {
    q: 'What are the limits?',
    a: 'The smallest tip is $0.01. Messages can be up to 140 bytes, and you cannot tip your own handle.',
  },
]

export function Faq() {
  const [open, setOpen] = useState<number | null>(0)

  return (
    <section id="faq" className="scroll-mt-24">
      <SectionHead title="Questions" hint="FAQ" />
      <div className="glass divide-y divide-[color:var(--line)] rounded-[28px] px-2 py-1">
        {ITEMS.map((item, i) => {
          const isOpen = open === i
          return (
            <div key={item.q}>
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={`faq-${i}`}
                onClick={() => setOpen(isOpen ? null : i)}
                className="flex min-h-14 w-full items-center justify-between gap-4 rounded-2xl px-4 py-4 text-left text-base font-semibold transition-colors hover:bg-black/[0.03]"
              >
                {item.q}
                <ChevronDown
                  className={`size-5 shrink-0 text-[color:var(--subtle)] transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
                />
              </button>
              <div id={`faq-${i}`} role="region" data-open={isOpen} className="faq-panel">
                <div>
                  <p className="px-4 pb-5 text-pretty text-[color:var(--muted)]">
                    {item.a}
                    {i === 4 && (
                      <>
                        {' '}
                        <a
                          href="https://faucet.circle.com"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-semibold text-[color:var(--ink)] underline underline-offset-2"
                        >
                          Open the faucet
                        </a>
                      </>
                    )}
                  </p>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}
