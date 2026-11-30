import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useMotionValue, useSpring, useTransform } from 'framer-motion'
import { Avatar } from '@/components/ui'
import { gradient, themeOf } from '@/lib/theme'

const hashTheme = (s: string) => [...s].reduce((a, c) => a + c.charCodeAt(0), 0) % 8

/** Live preview of the page you are about to claim. It follows the handle you type. */
export function HeroPreview({ handle }: { handle: string }) {
  const [idle, setIdle] = useState(0)
  const typed = handle.length > 0
  const theme = typed ? hashTheme(handle) : idle
  const t = themeOf(theme)
  const shown = typed ? handle : 'yourname'

  useEffect(() => {
    if (typed) return
    const id = setInterval(() => setIdle((i) => (i + 1) % 8), 3200)
    return () => clearInterval(id)
  }, [typed])

  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const rx = useSpring(useTransform(y, [-0.5, 0.5], [5, -5]), { stiffness: 140, damping: 18 })
  const ry = useSpring(useTransform(x, [-0.5, 0.5], [-7, 7]), { stiffness: 140, damping: 18 })

  return (
    <div
      className="relative mx-auto w-full max-w-[420px] [perspective:1200px]"
      onMouseMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect()
        x.set((e.clientX - r.left) / r.width - 0.5)
        y.set((e.clientY - r.top) / r.height - 0.5)
      }}
      onMouseLeave={() => {
        x.set(0)
        y.set(0)
      }}
    >
      <AnimatePresence>
        <motion.div
          key={theme}
          aria-hidden
          className="pointer-events-none absolute -inset-10 -z-10 rounded-full blur-3xl"
          style={{ background: gradient(t), opacity: 0.45 }}
          initial={{ opacity: 0.45 }}
          animate={{ opacity: 0.45 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
        />
      </AnimatePresence>

      <motion.div style={{ rotateX: rx, rotateY: ry }} className="dark-card rounded-[36px] p-6 [transform-style:preserve-3d]">
        <div className="flex items-center justify-between">
          <span className="rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.1em] text-white/70">
            Your page
          </span>
          <span className="flex items-center gap-1.5 text-[11px] font-medium text-white/60">
            <span className="size-1.5 rounded-full bg-[#7ef1b3]" /> Preview
          </span>
        </div>

        <div className="mt-8 flex items-center gap-4">
          <Avatar handle={shown} name={typed ? shown : 'You'} theme={theme} size={72} />
          <div className="min-w-0">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={shown}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.16 }}
                className="display truncate text-3xl font-bold"
              >
                @{shown}
              </motion.div>
            </AnimatePresence>
            <div className="mono mt-1 truncate text-[11px] text-white/50">kudo/{shown}</div>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-4 gap-2" aria-hidden>
          {['$1', '$5', '$10', '$25'].map((a, i) => (
            <div
              key={a}
              className={`flex h-11 items-center justify-center rounded-2xl text-sm font-semibold ${
                i === 1 ? 'bg-white text-[#0f2438]' : 'bg-white/10 text-white/80'
              }`}
            >
              {a}
            </div>
          ))}
        </div>

        <div
          aria-hidden
          className="mt-3 flex h-14 items-center justify-center rounded-2xl text-[15px] font-semibold text-[#0f2438]"
          style={{ background: gradient(t, 100) }}
        >
          Tip $5
        </div>

        <div className="mt-5 flex items-center justify-between text-[11px] text-white/45">
          <span>Straight to your wallet</span>
          <span>USDC on Arc</span>
        </div>
      </motion.div>
    </div>
  )
}
