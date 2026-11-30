import { useSyncExternalStore, type AnchorHTMLAttributes, type MouseEvent, type ReactNode } from 'react'

const EVENT = 'kudo:navigate'

function subscribe(cb: () => void) {
  window.addEventListener('popstate', cb)
  window.addEventListener(EVENT, cb)
  return () => {
    window.removeEventListener('popstate', cb)
    window.removeEventListener(EVENT, cb)
  }
}

const snapshot = () => window.location.pathname

export function usePath(): string {
  return useSyncExternalStore(subscribe, snapshot, () => '/')
}

export function navigate(to: string) {
  if (to === window.location.pathname + window.location.search) return
  window.history.pushState({}, '', to)
  window.dispatchEvent(new Event(EVENT))
  window.scrollTo({ top: 0 })
}

interface LinkProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> {
  to: string
  children: ReactNode
}

export function Link({ to, children, onClick, ...rest }: LinkProps) {
  const handle = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e)
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return
    e.preventDefault()
    navigate(to)
  }
  return (
    <a href={to} onClick={handle} {...rest}>
      {children}
    </a>
  )
}

export type Route =
  | { name: 'home' }
  | { name: 'profile'; handle: string }
  | { name: 'embed'; handle: string }
  | { name: 'me' }

export function parseRoute(path: string): Route {
  const parts = path.split('/').filter(Boolean)
  if (parts[0] === 'embed' && parts[1]) return { name: 'embed', handle: decodeURIComponent(parts[1]).toLowerCase() }
  if (parts[0] === 'u' && parts[1]) return { name: 'profile', handle: decodeURIComponent(parts[1]).toLowerCase() }
  if (parts[0] === 'me') return { name: 'me' }
  return { name: 'home' }
}
