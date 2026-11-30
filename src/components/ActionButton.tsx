import { Loader2 } from 'lucide-react'
import { useModal } from 'connectkit'
import { useAccount, useSwitchChain } from 'wagmi'
import { CHAIN, CHAIN_ID } from '@/lib/kudo'

interface Props {
  label: string
  busyLabel?: string
  busy?: boolean
  disabled?: boolean
  onClick: () => void
  className?: string
}

/** One primary CTA that also handles connect and wrong-network states. */
export function ActionButton({ label, busyLabel, busy, disabled, onClick, className = '' }: Props) {
  const { isConnected, chainId } = useAccount()
  const { setOpen } = useModal()
  const { switchChain, isPending } = useSwitchChain()

  let text = label
  let action = onClick
  let off = disabled
  if (!isConnected) {
    text = 'Connect wallet'
    action = () => setOpen(true)
    off = false
  } else if (chainId !== CHAIN_ID) {
    text = `Switch to ${CHAIN.name}`
    action = () => switchChain({ chainId: CHAIN_ID })
    off = isPending
  }

  return (
    <button
      type="button"
      onClick={action}
      disabled={busy || off}
      className={`btn-primary flex h-14 w-full items-center justify-center gap-2 rounded-2xl text-[15px] font-semibold ${className}`}
    >
      {busy ? (
        <>
          <Loader2 className="size-4 animate-spin" />
          {busyLabel ?? 'Working…'}
        </>
      ) : (
        text
      )}
    </button>
  )
}
