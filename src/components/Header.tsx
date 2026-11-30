import { useEffect, useState } from 'react'
import { ConnectKitButton } from 'connectkit'
import { motion } from 'framer-motion'
import { Search } from 'lucide-react'
import { Link, usePath } from '@/lib/router'
import { LogoMark } from '@/components/ui'
import { useUsdc, useMyProfile } from '@/hooks/useKudo'
import { shortAddr, usd } from '@/lib/format'

function Wallet() {
  const { balance } = useUsdc()
  return (
    <ConnectKitButton.Custom>
      {({ isConnected, show, address }) =>
        isConnected ? (
          <button
            onClick={show}
            className="glass flex h-11 items-center gap-2.5 rounded-full pl-4 pr-3 text-sm font-semibold transition-transform active:scale-[0.98]"
          >
            <span className="tabular-nums">{balance !== undefined ? `$${usd(balance)}` : '···'}</span>
            <span className="mono hidden rounded-full bg-black/[0.05] px-2.5 py-1 text-[11px] font-medium text-[color:var(--muted)] sm:block">
              {shortAddr(address)}
            </span>
          </button>
        ) : (
          <button onClick={show} className="btn-primary h-11 rounded-full px-5 text-sm font-semibold">
            Connect
          </button>
        )
      }
    </ConnectKitButton.Custom>
  )
}

export function Header({ onSearch }: { onSearch: () => void }) {
  const path = usePath()
  const { profile } = useMyProfile()
  const onMe = path === '/me'
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8)
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])

  return (
    <motion.header
      initial={{ y: -16, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 260, damping: 28 }}
      className={`sticky top-0 z-40 px-4 py-3 transition-all duration-300 ${
        scrolled ? 'border-b border-[color:var(--line)] bg-[rgba(246,244,239,0.72)] backdrop-blur-xl' : 'border-b border-transparent'
      }`}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5" aria-label="Kudo home">
          <LogoMark />
          <span className="display text-xl font-bold">kudo</span>
        </Link>
        <div className="flex items-center gap-2">
          <button
            onClick={onSearch}
            aria-label="Search creators"
            className="glass flex h-11 items-center gap-2 rounded-full px-3.5 text-sm font-semibold text-[color:var(--muted)] transition-transform active:scale-[0.98] sm:pr-2.5"
          >
            <Search className="size-4" />
            <kbd className="mono hidden rounded-md bg-black/5 px-1.5 py-0.5 text-[10px] sm:block">Ctrl K</kbd>
          </button>
          <Link
            to="/me"
            className={`flex h-11 max-w-[120px] items-center truncate rounded-full px-3 text-sm font-semibold transition-colors sm:max-w-none sm:px-4 ${
              onMe ? 'bg-black/[0.06]' : 'hover:bg-black/[0.04]'
            }`}
          >
            {profile ? `@${profile.handle}` : 'Claim'}
          </Link>
          <Wallet />
        </div>
      </div>
    </motion.header>
  )
}
