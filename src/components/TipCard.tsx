import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Check, ExternalLink } from 'lucide-react'
import { erc20Abi, type Hash } from 'viem'
import { useAccount } from 'wagmi'
import { toast } from 'sonner'
import { ActionButton } from '@/components/ActionButton'
import { useSend } from '@/hooks/useSend'
import { useUsdc } from '@/hooks/useKudo'
import { CHAIN_ID, KUDO_ADDRESS, USDC_ADDRESS, kudoAbi, type Profile } from '@/lib/kudo'
import { parseAmount } from '@/onchain-money'
import { buildTxExplorerUrl } from '@/onchain-facts'
import { isRejected, parseError } from '@/lib/errors'
import { usd } from '@/lib/format'
import { gradient, themeOf } from '@/lib/theme'

const PRESETS = ['1', '5', '10', '25']
const MIN_TIP = 10_000n
const FEE_RESERVE = 20_000n
const SPECTRAL = ['#5fbeff', '#af8ff4', '#f05c6b', '#ffcd83', '#7ef1b3']

type Phase = 'idle' | 'approving' | 'tipping'

function Burst() {
  return (
    <div className="pointer-events-none absolute left-1/2 top-24 -z-0">
      {Array.from({ length: 18 }).map((_, i) => {
        const a = (i / 18) * Math.PI * 2
        const d = 70 + (i % 3) * 26
        return (
          <motion.span
            key={i}
            className="absolute size-2 rounded-full"
            style={{ background: SPECTRAL[i % SPECTRAL.length] }}
            initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
            animate={{ x: Math.cos(a) * d, y: Math.sin(a) * d, opacity: 0, scale: 0.4 }}
            transition={{ duration: 0.9, ease: 'easeOut' }}
          />
        )
      })}
    </div>
  )
}

export function TipCard({ profile, onTipped }: { profile: Profile; onTipped?: () => void }) {
  const { address } = useAccount()
  const send = useSend()
  const { balance, allowance, refetch } = useUsdc()
  const [amount, setAmount] = useState(() => {
    const asked = new URLSearchParams(window.location.search).get('amount') ?? ''
    return /^\d+(\.\d{1,6})?$/.test(asked) && Number(asked) > 0 ? asked : '5'
  })
  const [message, setMessage] = useState('')
  const [phase, setPhase] = useState<Phase>('idle')
  const [receipt, setReceipt] = useState<{ tx: Hash; raw: bigint }>()

  const t = themeOf(profile.theme)
  const parsed = useMemo(() => {
    try {
      return parseAmount(CHAIN_ID, amount || '0').raw
    } catch {
      return undefined
    }
  }, [amount])

  const isOwn = !!address && address.toLowerCase() === profile.owner.toLowerCase()
  const tooSmall = parsed === undefined || parsed < MIN_TIP
  const insufficient = balance !== undefined && parsed !== undefined && parsed > balance
  // Gas is paid in the same USDC pool, so tipping the whole balance would strand the fee.
  const nearLimit = balance !== undefined && parsed !== undefined && !insufficient && parsed + FEE_RESERVE > balance
  const needsApprove = allowance !== undefined && parsed !== undefined && allowance < parsed
  const busy = phase !== 'idle'

  const run = async () => {
    if (parsed === undefined || !KUDO_ADDRESS) return
    try {
      if (needsApprove) {
        setPhase('approving')
        await send({ address: USDC_ADDRESS, abi: erc20Abi, functionName: 'approve', args: [KUDO_ADDRESS, parsed] })
        await refetch()
      }
      setPhase('tipping')
      const tx = await send({
        address: KUDO_ADDRESS,
        abi: kudoAbi,
        functionName: 'tip',
        args: [profile.handle, parsed, message.trim()],
      })
      setReceipt({ tx, raw: parsed })
      setMessage('')
      void refetch()
      onTipped?.()
    } catch (e) {
      if (!isRejected(e)) toast.error(parseError(e))
    } finally {
      setPhase('idle')
    }
  }

  let label = `Tip $${amount || '0'}`
  let disabled = false
  if (isOwn) {
    label = "That's you"
    disabled = true
  } else if (tooSmall) {
    label = 'Minimum $0.01'
    disabled = true
  } else if (insufficient) {
    label = 'Not enough USDC'
    disabled = true
  }

  return (
    <div className="glass relative overflow-hidden rounded-[32px]">
      <div className="h-1.5" style={{ background: gradient(t, 90) }} />
      <AnimatePresence mode="wait">
        {receipt ? (
          <motion.div
            key="done"
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="relative px-6 pb-7 pt-10 text-center"
          >
            <Burst />
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 380, damping: 18, delay: 0.1 }}
              className="relative mx-auto flex size-16 items-center justify-center rounded-full text-white"
              style={{ background: gradient(t) }}
            >
              <Check className="size-8" strokeWidth={3} />
            </motion.div>
            <div className="display relative mt-5 text-5xl font-bold tabular-nums">${usd(receipt.raw)}</div>
            <div className="relative mt-1 text-sm text-[color:var(--muted)]">sent to @{profile.handle}</div>
            <div className="relative mt-7 flex gap-2">
              <button
                onClick={() => setReceipt(undefined)}
                className="btn-primary h-12 flex-1 rounded-2xl text-sm font-semibold"
              >
                Tip again
              </button>
              <a
                href={buildTxExplorerUrl(CHAIN_ID, receipt.tx)}
                target="_blank"
                rel="noopener noreferrer"
                className="inner flex h-12 items-center gap-1.5 rounded-2xl px-4 text-sm font-semibold hover:bg-white"
              >
                Receipt <ExternalLink className="size-3.5" />
              </a>
            </div>
          </motion.div>
        ) : (
          <motion.div key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="p-5">
            <div className="inner spectral-focus rounded-3xl p-5">
              <div className="label">Amount</div>
              <div className="mt-1 flex items-baseline gap-1">
                <span className="display text-4xl font-bold text-[color:var(--subtle)]">$</span>
                <input
                  inputMode="decimal"
                  value={amount}
                  onChange={(e) => {
                    const v = e.target.value.replace(/[^0-9.]/g, '')
                    if (/^\d*\.?\d{0,6}$/.test(v)) setAmount(v)
                  }}
                  aria-label="Tip amount in USDC"
                  placeholder="0"
                  className="display w-full bg-transparent text-5xl font-bold tabular-nums outline-none placeholder:text-slate-300"
                />
                <span className="text-sm font-semibold text-[color:var(--subtle)]">USDC</span>
              </div>
            </div>

            <div className="mt-3 grid grid-cols-4 gap-2">
              {PRESETS.map((p) => (
                <button
                  key={p}
                  onClick={() => setAmount(p)}
                  className={`h-11 rounded-2xl text-sm font-semibold transition-all ${
                    amount === p ? 'btn-primary' : 'inner hover:bg-white active:scale-[0.97]'
                  }`}
                >
                  ${p}
                </button>
              ))}
            </div>

            <div className="inner relative mt-3 rounded-2xl px-4 py-3">
              <input
                value={message}
                onChange={(e) => setMessage(e.target.value.slice(0, 140))}
                placeholder="Add a note"
                aria-label="Message"
                className="w-full bg-transparent pr-10 text-sm outline-none placeholder:text-slate-400"
              />
              <span className="mono absolute right-4 top-1/2 -translate-y-1/2 text-[10px] text-[color:var(--subtle)]">
                {message.length}/140
              </span>
            </div>

            <div className="mt-4">
              <ActionButton
                label={label}
                disabled={disabled}
                busy={busy}
                busyLabel={phase === 'approving' ? 'Approve USDC in wallet…' : 'Confirm tip…'}
                onClick={() => void run()}
              />
            </div>

            <div className="mt-3 flex items-center justify-between px-1 text-xs text-[color:var(--subtle)]">
              {insufficient ? (
                <a
                  href="https://faucet.circle.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-[color:var(--ink)] underline underline-offset-2"
                >
                  Get test USDC
                </a>
              ) : nearLimit ? (
                <span className="text-[color:var(--danger)]">Keep about $0.02 for the network fee</span>
              ) : (
                <span>{needsApprove && !busy ? '2 steps: approve, then tip' : 'Straight to their wallet'}</span>
              )}
              {balance !== undefined && <span className="tabular-nums">Balance ${usd(balance)}</span>}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
