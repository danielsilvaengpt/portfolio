import React, { useEffect, useRef, useState } from 'react'
import { FUTURE_LINKS, GROUPS, LINKS, POINTS } from '../../data/constellation'
import type { GroupId, Point } from '../../data/constellation'
import type { Lang } from '../../hooks/useI18n'

// One field of pins, driven continuously by scroll progress:
// 0 pin matrix (the CNC machine) · 1 clusters · 2 work linked · 3 what is still to learn

interface Pin {
  gx: number // position on the machine bed, 0..1
  gz: number
  group: GroupId
  seed: number
  point?: Point
  slot: number // order inside its group
  x: number // last drawn position, for hit testing
  y: number
}

const rand = (i: number) => {
  const x = Math.sin(i * 91.7 + 13.1) * 43758.5453
  return x - Math.floor(x)
}
const clamp = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v))
const smooth = (v: number) => v * v * (3 - 2 * v)
const mix = (a: number, b: number, t: number) => a + (b - a) * t

const FILLER: GroupId[] = ['ai', 'ai', 'sys', 'web', 'metal']

function buildPins(columns: number, rows: number): Pin[] {
  const pins: Pin[] = Array.from({ length: columns * rows }, (_, i) => ({
    gx: (i % columns) / (columns - 1),
    gz: Math.floor(i / columns) / (rows - 1),
    group: FILLER[Math.floor(rand(i + 7) * FILLER.length)],
    seed: i,
    slot: 0,
    x: 0,
    y: 0,
  }))
  // Named points start as ordinary pins spread across the bed
  const used = new Set<number>()
  const slots: Partial<Record<GroupId, number>> = {}
  POINTS.forEach((point, i) => {
    let index = Math.floor(((i + 0.5) / POINTS.length) * pins.length + rand(i) * columns) % pins.length
    while (used.has(index)) index = (index + 1) % pins.length
    used.add(index)
    const slot = slots[point.group] ?? 0
    slots[point.group] = slot + 1
    Object.assign(pins[index], { point, group: point.group, slot })
  })
  return pins
}

export const Constellation: React.FC<{ lang: Lang }> = ({ lang }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const langRef = useRef(lang)
  const redrawRef = useRef<() => void>(() => {})
  const [tip, setTip] = useState<{ point: Point; left: number; top: number } | null>(null)

  useEffect(() => {
    langRef.current = lang
    redrawRef.current()
  }, [lang])

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    const section = canvas?.closest('section')
    if (!canvas || !ctx || !section) return

    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let pins: Pin[] = []
    let width = 0
    let height = 0
    let wide = true
    let area = { x: 0, y: 0, w: 0, h: 0 }
    let pointer: { x: number; y: number } | null = null
    let hover: Pin | null = null
    let progress = -1
    let born = 0
    let frame = 0
    let onScreen = true
    const peers = (group: GroupId) => POINTS.filter((p) => p.group === group).length

    const scrollProgress = () => {
      const step = window.innerHeight - 64
      const raw = clamp((64 - section.getBoundingClientRect().top) / step, 0, 3)
      return still ? Math.round(raw) : raw
    }

    // Where a pin sits on the machine: isometric projection of a moving surface
    const onBed = (pin: Pin, time: number, rise: number) => {
      const u = pin.gx - 0.5
      const v = pin.gz - 0.5
      const scale = Math.min(area.w / 1.42, area.h / 0.95)
      const bx = area.x + area.w / 2 + (u - v) * 0.71 * scale
      const by = area.y + area.h * 0.58 + (u + v) * 0.4 * scale
      const t = still ? 0 : time / 1700
      let lift =
        0.5 + 0.28 * Math.sin(u * 7 + t) * Math.cos(v * 6 - t * 0.7) +
        0.5 * Math.exp(-((u - 0.12) ** 2 + (v + 0.05) ** 2) * 22)
      if (pointer) {
        const d = Math.hypot(pointer.x - bx, pointer.y - (by - lift * scale * 0.2))
        lift += 0.55 * Math.exp(-(d * d) / 3600)
      }
      return { x: bx, base: by, y: by - lift * scale * 0.24 * rise, lift }
    }

    // Where it ends up: named points in a ring, the rest as a cloud around the cluster
    const inCluster = (pin: Pin, time: number) => {
      const group = GROUPS[pin.group]
      const size = Math.min(area.w, area.h)
      const cx = area.x + group.at[0] * area.w
      const cy = area.y + group.at[1] * area.h
      const drift = still ? 0 : Math.sin(time / 1500 + pin.seed) * 3
      if (pin.point) {
        const count = peers(pin.group)
        const angle = (pin.slot / count) * Math.PI * 2 + 0.6
        const radius = size * (pin.group === 'next' ? 0.09 : count > 4 ? 0.17 : 0.12)
        return { x: cx + Math.cos(angle) * radius, y: cy + Math.sin(angle) * radius + drift }
      }
      const angle = rand(pin.seed + 3) * Math.PI * 2 + (still ? 0 : time / 26000)
      const radius = size * 0.21 * Math.sqrt(rand(pin.seed + 11))
      return { x: cx + Math.cos(angle) * radius, y: cy + Math.sin(angle) * radius + drift }
    }

    const draw = (time: number) => {
      born ||= time
      const target = scrollProgress()
      progress = progress < 0 || still ? target : progress + (target - progress) * 0.12
      const language = langRef.current
      const morph = clamp(progress)
      const linked = smooth(clamp(progress - 1))
      const future = smooth(clamp(progress - 2))
      ctx.clearRect(0, 0, width, height)

      const named = new Map<string, Pin>()
      for (const pin of pins) {
        // Each pin leaves the bed at its own moment, so the matrix comes apart
        const t = smooth(clamp(morph * 1.5 - rand(pin.seed + 5) * 0.5))
        // Intro: the surface rises out of the flat bed, corner to corner
        const rise = still ? 1 : smooth(clamp((time - born - (pin.gx + pin.gz) * 450) / 900))
        const from = onBed(pin, time, rise)
        const to = inCluster(pin, time)
        pin.x = mix(from.x, to.x, t)
        pin.y = mix(from.y, to.y, t) - Math.sin(t * Math.PI) * 40 * rand(pin.seed + 9)

        if (t < 0.5) {
          // Metal stem of the pin, fading as it lifts off
          ctx.globalAlpha = (1 - t * 2) * 0.3
          ctx.strokeStyle = '#90969a'
          ctx.beginPath()
          ctx.moveTo(from.x, from.base)
          ctx.lineTo(pin.x, pin.y)
          ctx.stroke()
        }
        if (pin.point) {
          named.set(pin.point.id, pin)
          continue
        }
        const tint = clamp(from.lift - 0.35)
        ctx.globalAlpha = mix(0.35 + tint * 0.6, 0.22, t) * (1 - future * 0.5)
        ctx.fillStyle = t > 0.35 ? GROUPS[pin.group].color : from.lift > 1 ? '#f2b705' : '#c9ceee'
        const size = mix(wide ? 3 : 2.4, 1.8, t)
        ctx.fillRect(pin.x - size / 2, pin.y - size / 2, size, size)
      }

      // Links draw themselves, then carry a signal
      const link = (a: Pin, b: Pin, amount: number, color: string, i: number, dashed: boolean) => {
        const mx = (a.x + b.x) / 2 + (b.y - a.y) * 0.12
        const my = (a.y + b.y) / 2 - (b.x - a.x) * 0.12
        const at = (t: number) => ({
          x: mix(mix(a.x, mx, t), mix(mx, b.x, t), t),
          y: mix(mix(a.y, my, t), mix(my, b.y, t), t),
        })
        ctx.setLineDash(dashed ? [4, 6] : [])
        ctx.strokeStyle = color
        ctx.beginPath()
        ctx.moveTo(a.x, a.y)
        for (let step = 1; step <= 24; step++) {
          const p = at((step / 24) * amount)
          ctx.lineTo(p.x, p.y)
        }
        ctx.stroke()
        ctx.setLineDash([])
        if (!still && amount > 0.98) {
          const p = at((time / 2600 + rand(i + 21)) % 1)
          ctx.fillStyle = '#f2b705'
          ctx.beginPath()
          ctx.arc(p.x, p.y, 2, 0, Math.PI * 2)
          ctx.fill()
        }
      }

      const near = new Set<string>()
      LINKS.forEach(([a, b], i) => {
        const active = hover?.point && (hover.point.id === a || hover.point.id === b)
        if (active) near.add(a).add(b)
        const amount = active ? 1 : clamp(linked * 1.6 - (i / LINKS.length) * 0.6)
        if (!amount) return
        ctx.globalAlpha = active ? 1 : 0.4 * (1 - future * 0.6)
        link(named.get(a)!, named.get(b)!, amount, active ? '#f2b705' : '#f2b705', i, false)
      })
      FUTURE_LINKS.forEach(([a, b], i) => {
        const amount = clamp(future * 1.6 - i * 0.3)
        if (!amount) return
        ctx.globalAlpha = 0.75
        link(named.get(a)!, named.get(b)!, amount, '#e8e6e1', i + 40, true)
      })

      const labels = smooth(clamp(morph * 3 - 2))
      ctx.textAlign = 'center'
      ctx.globalAlpha = labels
      ctx.font = `500 ${wide ? 14 : 11}px "IBM Plex Sans", sans-serif`
      for (const [id, group] of Object.entries(GROUPS)) {
        const lift = Math.min(area.w, area.h) * (id === 'next' ? 0.17 : 0.23)
        ctx.fillStyle = group.color
        ctx.fillText(group[language], area.x + group.at[0] * area.w, area.y + group.at[1] * area.h - lift)
      }

      for (const pin of named.values()) {
        const { kind, id } = pin.point!
        const stageAlpha =
          mix(1, kind === 'work' ? 1 : 0.35, linked) * mix(1, kind === 'future' ? 1 : 0.4, future)
        const shown =
          pin === hover ? 1 :
          near.size > 0 && !near.has(id) ? 0.25 :
          kind === 'future' ? mix(stageAlpha, 1, future) : stageAlpha
        const base = kind === 'work' ? 6.5 : kind === 'future' ? 7.5 : 4.5
        const r = mix(2.8, wide ? base : base * 0.75, morph) * (pin === hover ? 1.35 : 1)
        const color = GROUPS[pin.group].color
        ctx.globalAlpha = shown
        ctx.beginPath()
        ctx.arc(pin.x, pin.y, r, 0, Math.PI * 2)
        if (kind === 'future' && morph > 0.5) {
          ctx.strokeStyle = color
          ctx.lineWidth = 1.5
          ctx.stroke()
          ctx.lineWidth = 1
        } else {
          ctx.fillStyle = color
          ctx.fill()
        }
        // Small screens label only the points that matter at this moment
        const key = progress > 2.5 ? kind === 'future' : kind !== 'skill'
        const label = pin === hover ? 1 : wide || key ? labels : 0
        if (label) {
          ctx.globalAlpha = shown * label
          ctx.fillStyle = '#e8e6e1'
          ctx.font = `${kind === 'work' ? 600 : 400} ${wide ? 13 : 11}px "IBM Plex Sans", sans-serif`
          const above = !wide && id === 'bi'
          ctx.fillText(pin.point![language], pin.x, above ? pin.y - r - 5 : pin.y + r + 15)
        }
      }
      ctx.globalAlpha = 1
    }

    const loop = (time: number) => {
      draw(time)
      frame = !still && onScreen ? requestAnimationFrame(loop) : 0
    }
    const redraw = () => {
      if (!frame) frame = requestAnimationFrame(loop)
    }
    redrawRef.current = redraw

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      width = canvas.clientWidth
      height = canvas.clientHeight
      canvas.width = width * dpr
      canvas.height = height * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      // Wide: points beside the text. Narrow: points above it.
      wide = width >= 768
      const content = Math.min(width, 1160)
      area = wide
        ? { x: (width - content) / 2 + content * 0.46, y: height * 0.07, w: content * 0.5, h: height * 0.84 }
        : { x: 36, y: 20, w: width - 72, h: height * 0.4 }
      pins = wide ? buildPins(30, 22) : buildPins(20, 15)
      redraw()
    }

    const pick = (event: PointerEvent) => {
      const box = canvas.getBoundingClientRect()
      const x = event.clientX - box.left
      const y = event.clientY - box.top
      pointer = { x, y }
      hover =
        progress > 0.7
          ? (pins.find((p) => p.point && Math.hypot(p.x - x, p.y - y) < 18) ?? null)
          : null
      setTip(
        hover?.point
          ? { point: hover.point, left: clamp(hover.x + 14, 8, width - 248), top: hover.y + 14 }
          : null,
      )
      redraw()
    }

    // Points move on scroll, so an open tooltip would be left behind
    const dismiss = () => {
      pointer = null
      hover = null
      setTip(null)
      redraw() // without a running loop, this is what follows the scroll
    }

    // No drawing while the hero is out of view
    const observer = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting
      if (onScreen) redraw()
    })
    observer.observe(canvas)
    window.addEventListener('resize', resize)
    // The text layer sits above the canvas, so listen on the window
    window.addEventListener('pointermove', pick)
    window.addEventListener('pointerdown', pick)
    window.addEventListener('scroll', dismiss, { passive: true })
    resize()
    document.fonts.ready.then(redraw)

    return () => {
      cancelAnimationFrame(frame)
      frame = 0
      observer.disconnect()
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', pick)
      window.removeEventListener('pointerdown', pick)
      window.removeEventListener('scroll', dismiss)
    }
  }, [])

  return (
    <>
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" aria-hidden="true" />
      {tip && (
        <div
          role="status"
          className="absolute z-20 max-w-[240px] rounded-lg border border-border-accent bg-dark-surface px-3 py-2 text-xs leading-relaxed text-text-primary pointer-events-none"
          style={{ left: tip.left, top: tip.top }}
        >
          <strong>{tip.point[lang]}</strong>: {lang === 'pt' ? tip.point.detailPt : tip.point.detailEn}
        </div>
      )}
      <ul className="sr-only">
        {POINTS.map((p) => (
          <li key={p.id}>
            {p[lang]}: {lang === 'pt' ? p.detailPt : p.detailEn}
          </li>
        ))}
      </ul>
    </>
  )
}
