import { useEffect, type CSSProperties, type ReactNode } from 'react'
import { animate, motion, useMotionValue, useTransform } from 'framer-motion'
import { gradient, themeOf } from '@/lib/theme'
import { initials } from '@/lib/format'

interface AvatarProps {
  handle: string
  name?: string
  theme: number
  size?: number
  className?: string
}

export function Avatar({ handle, name = '', theme, size = 44, className = '' }: AvatarProps) {
  const t = themeOf(theme)
  const style: CSSProperties = {
    width: size,
    height: size,
    borderRadius: size * 0.34,
    background: `radial-gradient(120% 90% at 20% 0%, rgba(255,255,255,0.42), transparent 55%), ${gradient(t)}`,
    fontSize: size * 0.36,
    boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.6), inset 0 -8px 16px -10px rgba(15,36,56,0.3), 0 8px 18px -8px rgba(15,36,56,0.4)',
  }
  return (
    <div
      aria-hidden
      className={`display flex shrink-0 items-center justify-center font-bold text-white ${className}`}
      style={style}
    >
      <span style={{ textShadow: '0 1px 6px rgba(15,36,56,0.25)' }}>{initials(name, handle)}</span>
    </div>
  )
}

/** Deterministic avatar for a bare wallet address. */
export function AddrAvatar({ address, size = 32 }: { address: string; size?: number }) {
  const theme = parseInt(address.slice(2, 4), 16) % 8
  const t = themeOf(theme)
  return (
    <div
      aria-hidden
      className="shrink-0"
      style={{
        width: size,
        height: size,
        borderRadius: size * 0.34,
        background: `radial-gradient(120% 90% at 20% 0%, rgba(255,255,255,0.4), transparent 55%), ${gradient(t, 200)}`,
        boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.55), 0 4px 10px -4px rgba(15,36,56,0.3)',
      }}
    />
  )
}

export function Count({ value, prefix = '$', digits = 2 }: { value: number; prefix?: string; digits?: number }) {
  const mv = useMotionValue(0)
  const text = useTransform(
    mv,
    (v) => prefix + v.toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits }),
  )
  useEffect(() => {
    const controls = animate(mv, value, { duration: 1, ease: [0.22, 1, 0.36, 1] })
    return () => controls.stop()
  }, [value, mv])
  return <motion.span className="tabular-nums">{text}</motion.span>
}

export function Skeleton({ className = '' }: { className?: string }) {
  return <div className={`skeleton ${className}`} />
}

export function LogoMark({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden>
      <rect width="32" height="32" rx="9" fill="#122d45" />
      <path d="M10 8v16M10 17l9-9M13.5 15l7 9" stroke="#fff" strokeWidth="3" strokeLinecap="round" fill="none" />
    </svg>
  )
}

/** Consistent heading for page sections: title left, quiet hint right, hairline underneath. */
export function SectionHead({ title, hint, icon }: { title: string; hint?: string; icon?: ReactNode }) {
  return (
    <div className="mb-6 flex items-end justify-between gap-4 border-b border-[color:var(--line)] pb-4">
      <h2 className="display flex items-center gap-3 text-3xl font-bold sm:text-4xl">
        {title}
        {icon}
      </h2>
      {hint && <span className="label pb-1.5">{hint}</span>}
    </div>
  )
}
