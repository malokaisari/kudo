import { Amount, usdcDecimalsFor } from '@/onchain-money'
import { CHAIN_ID } from '@/lib/kudo'

const decimals = usdcDecimalsFor(CHAIN_ID)

const withCommas = (whole: string) => whole.replace(/\B(?=(\d{3})+(?!\d))/g, ',')

/** "1,234.50" from a raw 6-decimal USDC amount. */
export function usd(raw: bigint, digits = 2): string {
  const fixed = Amount.fromRaw(raw, decimals).toFixed(digits)
  const [whole, frac] = fixed.split('.')
  return frac ? `${withCommas(whole)}.${frac}` : withCommas(whole)
}

/** Compact: 1.2K, 3.4M. Display only. */
export function usdCompact(raw: bigint): string {
  const n = Number(Amount.fromRaw(raw, decimals).toFixed(2))
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`
  if (n >= 10_000) return `${(n / 1_000).toFixed(1)}K`
  return usd(raw)
}

export const toNumber = (raw: bigint) => Number(Amount.fromRaw(raw, decimals).toFixed(2))

export const shortAddr = (a?: string) => (a ? `${a.slice(0, 6)}…${a.slice(-4)}` : '')

export function timeAgo(ts: number): string {
  const s = Math.max(0, Math.floor(Date.now() / 1000 - ts))
  if (s < 10) return 'now'
  if (s < 60) return `${s}s`
  if (s < 3600) return `${Math.floor(s / 60)}m`
  if (s < 86400) return `${Math.floor(s / 3600)}h`
  return `${Math.floor(s / 86400)}d`
}

export const initials = (name: string, handle: string) => {
  const base = (name || handle).trim()
  const parts = base.split(/\s+/).filter(Boolean)
  const two = parts.length > 1 ? parts[0][0] + parts[1][0] : base.slice(0, 2)
  return two.toUpperCase()
}
