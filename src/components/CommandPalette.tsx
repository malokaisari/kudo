import { useEffect, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { CornerDownLeft, Search } from 'lucide-react'
import { usePublicClient } from 'wagmi'
import { Modal } from '@/components/Modal'
import { Avatar } from '@/components/ui'
import { useTop } from '@/hooks/useKudo'
import { navigate } from '@/lib/router'
import { CHAIN_ID, HANDLE_RE, KUDO_ADDRESS, exists, kudoAbi, normalizeHandle } from '@/lib/kudo'
import { usd } from '@/lib/format'

function useDebounced(value: string, ms: number) {
  const [v, setV] = useState(value)
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms)
    return () => clearTimeout(t)
  }, [value, ms])
  return v
}

function Body({ onClose }: { onClose: () => void }) {
  const client = usePublicClient({ chainId: CHAIN_ID })
  const { profiles: top } = useTop()
  const [q, setQ] = useState('')
  const handle = normalizeHandle(q)
  const debounced = useDebounced(handle, 220)
  const valid = HANDLE_RE.test(handle)

  const search = useQuery({
    queryKey: ['search', debounced],
    enabled: !!client && !!KUDO_ADDRESS && HANDLE_RE.test(debounced),
    queryFn: async () => {
      const address = KUDO_ADDRESS
      if (!client || !address) return null
      const p = await client.readContract({ address, abi: kudoAbi, functionName: 'profileByHandle', args: [debounced] })
      return exists(p) ? p : null
    },
  })

  const hit = debounced === handle ? search.data : null
  const searching = valid && (debounced !== handle || search.isFetching)

  const go = (h: string) => {
    onClose()
    navigate(`/u/${h}`)
  }

  const suggestions = (top ?? []).filter((p) => p.received > 0n).slice(0, 5)

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        if (hit) go(hit.handle)
      }}
    >
      <div className="flex items-center gap-3 border-b border-[color:var(--line)] px-5">
        <Search className="size-5 text-[color:var(--subtle)]" />
        <input
          autoFocus
          value={q}
          onChange={(e) => setQ(e.target.value.replace(/[^a-zA-Z0-9_@]/g, '').slice(0, 21))}
          placeholder="Find a handle"
          aria-label="Search handle"
          autoCapitalize="none"
          spellCheck={false}
          className="display h-16 flex-1 bg-transparent text-xl font-semibold outline-none placeholder:text-slate-300"
        />
        <kbd className="mono rounded-md bg-black/5 px-1.5 py-0.5 text-[10px] text-[color:var(--subtle)]">esc</kbd>
      </div>

      <div className="p-2">
        {valid && (
          <div className="mb-1">
            {hit ? (
              <button
                type="button"
                onClick={() => go(hit.handle)}
                className="flex w-full items-center gap-3 rounded-2xl bg-black/[0.04] px-3 py-3 text-left"
              >
                <Avatar handle={hit.handle} name={hit.name} theme={hit.theme} size={40} />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-semibold">{hit.name || `@${hit.handle}`}</div>
                  <div className="truncate text-xs text-[color:var(--muted)]">@{hit.handle}</div>
                </div>
                <CornerDownLeft className="size-4 text-[color:var(--subtle)]" />
              </button>
            ) : (
              <div className="px-3 py-4 text-sm text-[color:var(--muted)]">
                {searching ? 'Searching…' : `@${handle} is free.`}
              </div>
            )}
          </div>
        )}

        {!valid && suggestions.length > 0 && (
          <>
            <div className="label px-3 pb-1 pt-2">Top</div>
            {suggestions.map((p) => (
              <button
                key={p.handle}
                type="button"
                onClick={() => go(p.handle)}
                className="flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left transition-colors hover:bg-black/[0.04]"
              >
                <Avatar handle={p.handle} name={p.name} theme={p.theme} size={36} />
                <div className="min-w-0 flex-1 truncate text-sm font-semibold">@{p.handle}</div>
                <span className="display text-sm font-bold tabular-nums">${usd(p.received)}</span>
              </button>
            ))}
          </>
        )}

        {!valid && suggestions.length === 0 && (
          <div className="px-3 py-6 text-center text-sm text-[color:var(--muted)]">Type a handle.</div>
        )}
      </div>
    </form>
  )
}

export function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Modal open={open} onClose={onClose} align="top" label="Search creators">
      <Body onClose={onClose} />
    </Modal>
  )
}
