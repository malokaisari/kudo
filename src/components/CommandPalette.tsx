import { useEffect, useState, type KeyboardEvent } from 'react'
import { useQuery } from '@tanstack/react-query'
import { CornerDownLeft, Search, UserPlus } from 'lucide-react'
import { usePublicClient } from 'wagmi'
import { Modal } from '@/components/Modal'
import { Avatar } from '@/components/ui'
import { useTop } from '@/hooks/useKudo'
import { navigate } from '@/lib/router'
import { CHAIN_ID, HANDLE_RE, KUDO_ADDRESS, exists, kudoAbi, normalizeHandle, type Profile } from '@/lib/kudo'
import { usd } from '@/lib/format'

function useDebounced(value: string, ms: number) {
  const [v, setV] = useState(value)
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms)
    return () => clearTimeout(t)
  }, [value, ms])
  return v
}

type Item = { kind: 'creator'; profile: Profile } | { kind: 'free'; handle: string }

const hashTheme = (s: string) => [...s].reduce((a, c) => a + c.charCodeAt(0), 0) % 8

function Body({ onClose }: { onClose: () => void }) {
  const client = usePublicClient({ chainId: CHAIN_ID })
  const { profiles: top } = useTop()
  const [q, setQ] = useState('')
  const [active, setActive] = useState(0)
  const handle = normalizeHandle(q)
  const debounced = useDebounced(handle, 200)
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

  const settled = debounced === handle && !search.isFetching && search.isSuccess
  const searching = valid && !settled

  const suggestions = (top ?? []).filter((p) => p.received > 0n).slice(0, 5)

  let items: Item[] = []
  if (valid) {
    if (settled) items = search.data ? [{ kind: 'creator', profile: search.data }] : [{ kind: 'free', handle }]
  } else if (handle.length === 0) {
    items = suggestions.map((profile) => ({ kind: 'creator', profile }))
  }

  const idx = Math.min(active, Math.max(items.length - 1, 0))

  const choose = (item: Item | undefined) => {
    if (!item) return
    onClose()
    if (item.kind === 'creator') navigate(`/u/${item.profile.handle}`)
    else navigate(`/me?handle=${item.handle}`)
  }

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (items.length === 0) return
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActive((idx + 1) % items.length)
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActive((idx - 1 + items.length) % items.length)
    }
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        choose(items[idx])
      }}
    >
      <div className="flex items-center gap-3 border-b border-[color:var(--line)] px-5">
        <Search className="size-5 text-[color:var(--subtle)]" />
        <input
          autoFocus
          value={q}
          onChange={(e) => {
            setQ(e.target.value.replace(/[^a-zA-Z0-9_@]/g, '').slice(0, 21))
            setActive(0)
          }}
          onKeyDown={onKeyDown}
          placeholder="Find a handle"
          aria-label="Search handle"
          role="combobox"
          aria-expanded={items.length > 0}
          aria-controls="search-results"
          aria-activedescendant={items.length > 0 ? `search-item-${idx}` : undefined}
          autoCapitalize="none"
          spellCheck={false}
          className="display h-16 flex-1 bg-transparent text-xl font-semibold outline-none placeholder:text-[color:var(--subtle)]"
        />
        <kbd className="mono rounded-md bg-black/5 px-1.5 py-0.5 text-[10px] text-[color:var(--subtle)]">esc</kbd>
      </div>

      <div className="p-2" id="search-results" role="listbox" aria-label="Results">
        {handle.length === 0 && items.length > 0 && <div className="label px-3 pb-1 pt-2">Top creators</div>}

        {items.map((item, i) => {
          const on = i === idx
          const base = `flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left transition-colors ${
            on ? 'bg-black/[0.06]' : 'hover:bg-black/[0.04]'
          }`
          if (item.kind === 'creator') {
            const p = item.profile
            return (
              <button
                key={p.handle}
                id={`search-item-${i}`}
                role="option"
                aria-selected={on}
                type="button"
                onMouseMove={() => setActive(i)}
                onClick={() => choose(item)}
                className={base}
              >
                <Avatar handle={p.handle} name={p.name} theme={p.theme} size={40} />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-semibold">{p.name || `@${p.handle}`}</div>
                  <div className="truncate text-xs text-[color:var(--muted)]">@{p.handle}</div>
                </div>
                {handle.length === 0 ? (
                  <span className="display text-sm font-bold tabular-nums">${usd(p.received)}</span>
                ) : (
                  <span className="flex items-center gap-1 text-xs font-semibold text-[color:var(--muted)]">
                    View <CornerDownLeft className="size-3.5" />
                  </span>
                )}
              </button>
            )
          }
          return (
            <button
              key={item.handle}
              id={`search-item-${i}`}
              role="option"
              aria-selected={on}
              type="button"
              onMouseMove={() => setActive(i)}
              onClick={() => choose(item)}
              className={base}
            >
              <Avatar handle={item.handle} theme={hashTheme(item.handle)} size={40} />
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-semibold">@{item.handle}</div>
                <div className="truncate text-xs text-[color:var(--muted)]">Available. Claim it.</div>
              </div>
              <span className="flex items-center gap-1.5 rounded-full bg-[color:var(--accent)] px-3 py-1.5 text-xs font-semibold text-white">
                <UserPlus className="size-3.5" /> Claim
              </span>
            </button>
          )
        })}

        {searching && <div className="px-3 py-5 text-sm text-[color:var(--muted)]">Searching…</div>}

        {!valid && handle.length > 0 && (
          <div className="px-3 py-5 text-sm text-[color:var(--muted)]">3-20 characters: letters, numbers, underscore.</div>
        )}

        {handle.length === 0 && items.length === 0 && (
          <div className="px-3 py-6 text-center text-sm text-[color:var(--muted)]">Type a handle to find a creator.</div>
        )}
      </div>

      <div className="flex items-center gap-4 border-t border-[color:var(--line)] px-5 py-3 text-[11px] text-[color:var(--subtle)]">
        <span>
          <kbd className="mono rounded bg-black/5 px-1">↑</kbd> <kbd className="mono rounded bg-black/5 px-1">↓</kbd> move
        </span>
        <span>
          <kbd className="mono rounded bg-black/5 px-1">enter</kbd> open
        </span>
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
