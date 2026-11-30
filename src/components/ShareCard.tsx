import { useEffect, useState } from 'react'
import { Check, Copy, Download } from 'lucide-react'
import QRCode from 'qrcode'
import { toast } from 'sonner'
import { Modal } from '@/components/Modal'
import { useShareLink } from '@/hooks/useShare'
import { themeOf } from '@/lib/theme'
import { initials } from '@/lib/format'
import type { Profile } from '@/lib/kudo'

const W = 1080
const H = 1350
const AMOUNTS = ['', '1', '5', '10', '25']

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
}

function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number, maxLines: number): string[] {
  const words = text.split(/\s+/)
  const lines: string[] = []
  let line = ''
  for (const w of words) {
    const test = line ? `${line} ${w}` : w
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line)
      line = w
    } else line = test
  }
  if (line) lines.push(line)
  if (lines.length > maxLines) {
    lines.length = maxLines
    lines[maxLines - 1] = `${lines[maxLines - 1].replace(/.{1}$/, '')}…`
  }
  return lines
}

async function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = src
  })
}

async function draw(profile: Profile, link: string): Promise<string> {
  await Promise.all([
    document.fonts.load('700 72px "Space Grotesk"'),
    document.fonts.load('500 34px "DM Sans"'),
    document.fonts.load('500 28px "JetBrains Mono"'),
  ]).catch(() => undefined)

  const t = themeOf(profile.theme)
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('canvas')

  const bg = ctx.createLinearGradient(0, 0, W, H)
  bg.addColorStop(0, t.from)
  bg.addColorStop(1, t.to)
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, W, H)
  const glow = ctx.createRadialGradient(W * 0.85, 0, 0, W * 0.85, 0, 700)
  glow.addColorStop(0, 'rgba(255,255,255,0.55)')
  glow.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = glow
  ctx.fillRect(0, 0, W, H)

  // brand
  ctx.fillStyle = '#fff'
  ctx.font = '700 56px "Space Grotesk", sans-serif'
  ctx.textBaseline = 'alphabetic'
  ctx.fillText('kudo', 90, 140)

  // card
  ctx.save()
  ctx.shadowColor = 'rgba(15,36,56,0.35)'
  ctx.shadowBlur = 80
  ctx.shadowOffsetY = 30
  roundRect(ctx, 90, 210, 900, 1010, 72)
  ctx.fillStyle = '#ffffff'
  ctx.fill()
  ctx.restore()

  // avatar
  const av = ctx.createLinearGradient(140, 262, 300, 422)
  av.addColorStop(0, t.from)
  av.addColorStop(1, t.to)
  roundRect(ctx, 140, 262, 150, 150, 50)
  ctx.fillStyle = av
  ctx.fill()
  ctx.fillStyle = '#fff'
  ctx.font = '700 56px "Space Grotesk", sans-serif'
  ctx.textAlign = 'center'
  ctx.fillText(initials(profile.name, profile.handle), 215, 359)
  ctx.textAlign = 'left'

  // name + handle
  ctx.fillStyle = '#0f2438'
  ctx.font = '700 72px "Space Grotesk", sans-serif'
  const name = profile.name || `@${profile.handle}`
  ctx.fillText(name.length > 20 ? `${name.slice(0, 19)}…` : name, 140, 505)
  ctx.fillStyle = '#5d6b7a'
  ctx.font = '500 38px "DM Sans", sans-serif'
  ctx.fillText(`@${profile.handle}`, 140, 564)

  if (profile.bio) {
    ctx.fillStyle = '#334155'
    ctx.font = '500 32px "DM Sans", sans-serif'
    wrap(ctx, profile.bio, 800, 2).forEach((l, i) => ctx.fillText(l, 140, 628 + i * 44))
  }

  // qr
  const qr = await loadImage(
    await QRCode.toDataURL(link, { margin: 1, width: 440, color: { dark: '#122d45', light: '#ffffff' } }),
  )
  ctx.drawImage(qr, 320, 740, 440, 440)

  ctx.fillStyle = '#5d6b7a'
  ctx.font = '500 26px "JetBrains Mono", monospace'
  ctx.textAlign = 'center'
  const short = link.replace(/^https?:\/\//, '')
  ctx.fillText(short.length > 44 ? `${short.slice(0, 43)}…` : short, W / 2, 1198)

  ctx.fillStyle = 'rgba(255,255,255,0.95)'
  ctx.font = '600 38px "DM Sans", sans-serif'
  ctx.fillText('Tip in USDC on Arc', W / 2, 1296)

  return canvas.toDataURL('image/png')
}

interface Props {
  open: boolean
  onClose: () => void
  profile: Profile
}

export function ShareCard({ open, onClose, profile }: Props) {
  const [amount, setAmount] = useState('')
  const link = useShareLink(`/u/${profile.handle}${amount ? `?amount=${amount}` : ''}`)
  const [png, setPng] = useState<string>()
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!open || !link) return
    let live = true
    draw(profile, link)
      .then((url) => live && setPng(url))
      .catch(() => live && toast.error('Could not render the card'))
    return () => {
      live = false
    }
  }, [open, link, profile])

  const download = () => {
    if (!png) return
    const a = document.createElement('a')
    a.href = png
    a.download = `kudo-${profile.handle}.png`
    a.click()
  }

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

  return (
    <Modal open={open} onClose={onClose} label="Share card">
      <div className="p-5">
        <div className="mb-3 flex items-center justify-between">
          <div className="display text-xl font-bold">Share card</div>
          <button onClick={onClose} className="text-sm font-semibold text-[color:var(--muted)]">
            Close
          </button>
        </div>

        <div className="relative mx-auto aspect-[4/5] w-full max-w-[300px] overflow-hidden rounded-3xl bg-black/5">
          {png ? <img src={png} alt={`Share card for @${profile.handle}`} className="size-full object-cover" /> : <div className="skeleton size-full" />}
        </div>

        <div className="label mb-2 mt-5">Ask for</div>
        <div className="grid grid-cols-5 gap-2">
          {AMOUNTS.map((a) => (
            <button
              key={a || 'any'}
              onClick={() => setAmount(a)}
              className={`h-10 rounded-xl text-sm font-semibold ${amount === a ? 'btn-primary' : 'inner hover:bg-white'}`}
            >
              {a ? `$${a}` : 'Any'}
            </button>
          ))}
        </div>

        <div className="mt-5 flex gap-2">
          <button onClick={download} disabled={!png} className="btn-primary flex h-12 flex-1 items-center justify-center gap-2 rounded-2xl text-sm font-semibold">
            <Download className="size-4" /> Download
          </button>
          <button
            onClick={() => void copy()}
            disabled={!link}
            className="inner flex h-12 items-center gap-2 rounded-2xl px-5 text-sm font-semibold hover:bg-white"
          >
            {copied ? <Check className="size-4 text-[color:var(--success)]" /> : <Copy className="size-4" />}
            Link
          </button>
        </div>
      </div>
    </Modal>
  )
}
