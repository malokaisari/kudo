import { useEffect, useRef } from 'react'
import { toast } from 'sonner'
import { useMyProfile, useTips } from '@/hooks/useKudo'
import { shortAddr, usd } from '@/lib/format'

/** Pops a toast when a new tip lands for the connected creator. Renders nothing. */
export function TipAlerts() {
  const { profile } = useMyProfile()
  const { all, isLoading } = useTips(profile?.handle)
  const seen = useRef<Set<string> | null>(null)
  const owner = useRef<string | undefined>(undefined)

  useEffect(() => {
    if (owner.current !== profile?.handle) {
      owner.current = profile?.handle
      seen.current = null
    }
    if (!profile || isLoading) return
    if (seen.current === null) {
      seen.current = new Set(all.map((t) => t.id))
      return
    }
    for (const t of all) {
      if (seen.current.has(t.id)) continue
      seen.current.add(t.id)
      toast.success(`${shortAddr(t.from)} tipped you $${usd(t.amount)}`, {
        description: t.message || undefined,
        duration: 7000,
      })
    }
  }, [all, isLoading, profile])

  return null
}
