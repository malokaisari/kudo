import { useState } from 'react'
import { Check, Loader2, X } from 'lucide-react'
import { Avatar } from '@/components/ui'
import { ActionButton } from '@/components/ActionButton'
import { useAvailability } from '@/hooks/useKudo'
import { HANDLE_RE, normalizeHandle } from '@/lib/kudo'
import { THEMES, gradient } from '@/lib/theme'

export interface FormValues {
  handle: string
  name: string
  bio: string
  theme: number
}

interface Props {
  mode: 'claim' | 'edit'
  initial: FormValues
  busy: boolean
  onSubmit: (v: FormValues) => void
}

export function ProfileForm({ mode, initial, busy, onSubmit }: Props) {
  const [v, setV] = useState<FormValues>(initial)
  const claiming = mode === 'claim'
  const handle = normalizeHandle(v.handle)
  const { available, pending, valid } = useAvailability(claiming ? handle : '')

  const handleOk = !claiming || (valid && available === true && !pending)
  const dirty = claiming || v.name !== initial.name || v.bio !== initial.bio || v.theme !== initial.theme
  const canSubmit = handleOk && dirty && HANDLE_RE.test(handle)

  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
      <div className="glass rounded-[32px] p-6">
        {claiming && (
          <div className="mb-5">
            <label className="label" htmlFor="handle">
              Handle
            </label>
            <div className="inner mt-2 flex items-center gap-1 rounded-2xl px-4">
              <span className="display font-semibold text-[color:var(--subtle)]">kudo/</span>
              <input
                id="handle"
                value={v.handle}
                onChange={(e) => setV({ ...v, handle: e.target.value.replace(/[^a-zA-Z0-9_@]/g, '').slice(0, 21) })}
                placeholder="yourname"
                autoCapitalize="none"
                spellCheck={false}
                className="display h-14 min-w-0 flex-1 bg-transparent text-lg font-semibold outline-none placeholder:text-slate-300"
              />
              {valid && pending && <Loader2 className="size-4 animate-spin text-[color:var(--subtle)]" />}
              {valid && !pending && available === true && <Check className="size-4 text-[color:var(--success)]" />}
              {valid && !pending && available === false && (
                <span className="flex items-center gap-1 text-xs font-semibold text-[color:var(--danger)]">
                  Taken <X className="size-4" />
                </span>
              )}
            </div>
            <p className="mt-1.5 px-1 text-xs text-[color:var(--subtle)]">Permanent. 3-20 characters.</p>
          </div>
        )}

        <label className="label" htmlFor="name">
          Name
        </label>
        <input
          id="name"
          value={v.name}
          onChange={(e) => setV({ ...v, name: e.target.value.slice(0, 32) })}
          placeholder="Display name"
          className="inner mb-5 mt-2 h-14 w-full rounded-2xl px-4 font-medium outline-none focus:ring-2 focus:ring-[color:var(--focus)]"
        />

        <label className="label" htmlFor="bio">
          Bio
        </label>
        <textarea
          id="bio"
          value={v.bio}
          onChange={(e) => setV({ ...v, bio: e.target.value.slice(0, 160) })}
          placeholder="One line about you"
          rows={3}
          className="inner mb-1 mt-2 w-full resize-none rounded-2xl px-4 py-3.5 outline-none focus:ring-2 focus:ring-[color:var(--focus)]"
        />
        <div className="mono mb-5 text-right text-[10px] text-[color:var(--subtle)]">{v.bio.length}/160</div>

        <div className="label mb-2">Color</div>
        <div className="mb-6 flex flex-wrap gap-2.5">
          {THEMES.map((t, i) => (
            <button
              key={t.name}
              type="button"
              onClick={() => setV({ ...v, theme: i })}
              aria-label={t.name}
              aria-pressed={v.theme === i}
              className={`size-11 rounded-2xl transition-all ${
                v.theme === i ? 'scale-105 ring-2 ring-[color:var(--ink)] ring-offset-2 ring-offset-white' : 'hover:scale-105'
              }`}
              style={{ background: gradient(t) }}
            />
          ))}
        </div>

        <ActionButton
          label={claiming ? 'Claim handle' : 'Save changes'}
          busyLabel="Confirm in wallet…"
          busy={busy}
          disabled={!canSubmit}
          onClick={() => onSubmit({ ...v, handle })}
        />
      </div>

      <div className="lg:sticky lg:top-24 lg:self-start">
        <div className="label mb-2 px-1">Preview</div>
        <div className="glass overflow-hidden rounded-[28px]">
          <div className="h-20" style={{ background: gradient(THEMES[v.theme], 120) }} />
          <div className="px-5 pb-5">
            <div className="-mt-8 w-fit rounded-[24px] ring-4 ring-white/80">
              <Avatar handle={handle || 'you'} name={v.name} theme={v.theme} size={64} />
            </div>
            <div className="display mt-3 truncate text-2xl font-bold">{v.name || `@${handle || 'you'}`}</div>
            <div className="text-sm text-[color:var(--muted)]">@{handle || 'you'}</div>
            <p className="mt-2 min-h-5 text-sm text-[color:var(--ink-2)]">{v.bio}</p>
          </div>
        </div>
      </div>
    </div>
  )
}
