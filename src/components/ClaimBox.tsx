import { ArrowRight, Check, Loader2, X } from 'lucide-react'
import { navigate } from '@/lib/router'
import { useAvailability } from '@/hooks/useKudo'
import { normalizeHandle } from '@/lib/kudo'

interface Props {
  value: string
  onChange: (v: string) => void
}

export function ClaimBox({ value, onChange }: Props) {
  const handle = normalizeHandle(value)
  const { available, pending, valid } = useAvailability(handle)

  const taken = valid && !pending && available === false
  const free = valid && !pending && available === true

  const go = () => {
    if (!valid) return
    navigate(taken ? `/u/${handle}` : `/me?handle=${handle}`)
  }

  const typed = handle.length > 0
  const hint = !typed
    ? 'Pick a name. It is yours for good.'
    : !valid
      ? '3-20 characters: letters, numbers, underscore.'
      : pending
        ? 'Checking…'
        : taken
          ? `@${handle} is taken. Open the profile.`
          : `@${handle} is available.`

  return (
    <div className="w-full max-w-lg">
      <form
        onSubmit={(e) => {
          e.preventDefault()
          go()
        }}
        className="glass spectral-focus flex w-full items-center gap-2 rounded-[22px] p-2 pl-5"
      >
        <span className="display select-none text-lg font-semibold text-[color:var(--subtle)]">kudo/</span>
        <input
          value={value}
          onChange={(e) => onChange(e.target.value.replace(/[^a-zA-Z0-9_@]/g, '').slice(0, 21))}
          placeholder="yourname"
          aria-label="Handle"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          className="display min-w-0 flex-1 bg-transparent py-3 text-lg font-semibold outline-none placeholder:text-slate-300"
        />
        <span className="flex w-6 items-center justify-center" aria-live="polite">
          {valid && pending && <Loader2 className="size-4 animate-spin text-[color:var(--subtle)]" />}
          {free && <Check className="size-4 text-[color:var(--success)]" />}
          {taken && <X className="size-4 text-[color:var(--danger)]" />}
        </span>
        <button
          type="submit"
          disabled={!valid || pending}
          className="btn-primary flex h-12 items-center gap-1.5 rounded-2xl px-5 text-sm font-semibold"
        >
          {taken ? 'Open' : 'Claim'}
          <ArrowRight className="size-4" />
        </button>
      </form>
      <p
        aria-live="polite"
        className={`mt-2.5 px-2 text-sm ${
          free ? 'text-[color:var(--success)]' : taken ? 'text-[color:var(--danger)]' : 'text-[color:var(--muted)]'
        }`}
      >
        {hint}
      </p>
    </div>
  )
}
