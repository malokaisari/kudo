import { ExternalLink } from 'lucide-react'
import { LogoMark } from '@/components/ui'
import { CHAIN, CHAIN_ID, KUDO_ADDRESS } from '@/lib/kudo'
import { buildAddressExplorerUrl } from '@/onchain-facts'

export function Footer() {
  return (
    <footer className="mx-auto max-w-6xl px-4 pb-24 pt-4">
      <div className="flex flex-col items-start justify-between gap-4 border-t border-[color:var(--line)] pt-6 sm:flex-row sm:items-center">
        <div className="flex items-center gap-2.5 text-sm text-[color:var(--muted)]">
          <LogoMark size={22} />
          <span>Tips settle in USDC on {CHAIN.name}.</span>
        </div>
        <div className="flex items-center gap-5 text-sm font-semibold">
          {KUDO_ADDRESS && (
            <a
              href={buildAddressExplorerUrl(CHAIN_ID, KUDO_ADDRESS)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 text-[color:var(--muted)] transition-colors hover:text-[color:var(--ink)]"
            >
              Contract <ExternalLink className="size-3.5" />
            </a>
          )}
          <a
            href="https://faucet.circle.com"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 text-[color:var(--muted)] transition-colors hover:text-[color:var(--ink)]"
          >
            Test USDC <ExternalLink className="size-3.5" />
          </a>
        </div>
      </div>
    </footer>
  )
}
