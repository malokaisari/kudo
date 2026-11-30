import { useState } from 'react'
import { Check, Copy, Share2 } from 'lucide-react'
import { toast } from 'sonner'
import { useShareLink } from '@/hooks/useShare'

export function ShareBar({ handle }: { handle: string }) {
  const link = useShareLink(`/u/${handle}`)
  const [copied, setCopied] = useState(false)

  const copy = async () => {
    if (!link) return
    try {
      await navigator.clipboard.writeText(link)
      setCopied(true)
      setTimeout(() => setCopied(false), 1600)
    } catch {
      toast.error('Copy failed')
    }
  }

  const xHref = link
    ? `https://twitter.com/intent/tweet?text=${encodeURIComponent(`Tip me in USDC`)}&url=${encodeURIComponent(link)}`
    : undefined

  return (
    <div className="flex items-center gap-2">
      <button
        onClick={() => void copy()}
        disabled={!link}
        className="inner flex h-11 flex-1 items-center justify-between gap-2 rounded-2xl px-4 text-sm font-semibold transition-colors hover:bg-white disabled:opacity-50"
      >
        <span className="mono truncate text-[12px] font-medium text-[color:var(--muted)]">
          {link ? link.replace(/^https?:\/\//, '') : '…'}
        </span>
        {copied ? <Check className="size-4 text-[color:var(--success)]" /> : <Copy className="size-4" />}
      </button>
      <a
        href={xHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Share on X"
        aria-disabled={!xHref}
        className="inner flex size-11 items-center justify-center rounded-2xl transition-colors hover:bg-white"
      >
        <Share2 className="size-4" />
      </a>
    </div>
  )
}
