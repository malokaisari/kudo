import { useState } from 'react'
import { Check, Code2, Copy } from 'lucide-react'
import { toast } from 'sonner'
import { useShareLink } from '@/hooks/useShare'

export function EmbedCode({ handle }: { handle: string }) {
  const link = useShareLink(`/embed/${handle}`)
  const [copied, setCopied] = useState(false)
  const snippet = link ? `<iframe src="${link}" width="400" height="560" style="border:0;border-radius:24px" title="Tip @${handle}"></iframe>` : ''

  const copy = async () => {
    if (!snippet) return
    try {
      await navigator.clipboard.writeText(snippet)
      setCopied(true)
      setTimeout(() => setCopied(false), 1600)
    } catch {
      toast.error('Copy failed')
    }
  }

  return (
    <section className="glass rounded-[28px] p-5">
      <div className="mb-3 flex items-center gap-2">
        <Code2 className="size-4 text-[color:var(--subtle)]" />
        <span className="label">Embed on your site</span>
      </div>
      <div className="inner mono max-h-24 overflow-hidden break-all rounded-2xl p-3 text-[11px] leading-relaxed text-[color:var(--muted)]">
        {snippet || '…'}
      </div>
      <button
        onClick={() => void copy()}
        disabled={!snippet}
        className="btn-primary mt-3 flex h-11 w-full items-center justify-center gap-2 rounded-2xl text-sm font-semibold"
      >
        {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
        {copied ? 'Copied' : 'Copy code'}
      </button>
    </section>
  )
}
