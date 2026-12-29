// The name gives way under the pointer, on both sides at once: its points really move.
import data from './name.json'

type Pt = number[]
export interface Pull { x: number; y: number; force: number }
const REST: Pull = { x: 0, y: 0, force: 0 }
const REACH = 300

const bend = (p: Pull, x: number, y: number): [number, number] => {
  if (!p.force) return [x, y]
  const dx = x - p.x
  const dy = y - p.y
  const r = Math.hypot(dx, dy)
  const k = (p.force * Math.exp(-((r / REACH) ** 2))) / (r + 90)
  return [Math.round((x + dx * k) * 10) / 10, Math.round((y + dy * k) * 10) / 10]
}

/** The four drawings of a word: outline, handles, off-curve points and on-curve points */
export function drawWord(word: number, pull = REST) {
  const w = data.words[word]
  const at = (x: number, y: number) => bend(pull, x, y)
  return {
    outline: w.d.replace(/(-?\d+) (-?\d+)/g, (_, x, y) => at(+x, +y).join(' ')),
    arms: w.arms.map((a: Pt) => `M${at(a[0], a[1])}L${at(a[2], a[3])}L${at(a[4], a[5])}`).join(''),
    off: w.off.map((p: Pt) => { const [x, y] = at(p[0], p[1]); return `M${x - 5.5} ${y}a5.5 5.5 0 1 0 11 0a5.5 5.5 0 1 0 -11 0` }).join(''),
    on: w.on.map((p: Pt) => { const [x, y] = at(p[0], p[1]); return `M${x - 6} ${y - 6}h12v12h-12z` }).join(''),
  }
}

export function startBend() {
  if (!matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches) return () => {}
  const off = new AbortController()
  const hero = document.querySelector<HTMLElement>('.front .hero')!
  const words = [0, 1].map((i) => ({
    svg: hero.querySelector<SVGSVGElement>(`[data-word="${i}"]`)!,
    parts: [...document.querySelectorAll<SVGPathElement>(`[data-word="${i}"] [data-part]`)],
    pull: { ...REST },
  }))
  let mouse: { x: number; y: number } | null = null
  let speed = 0
  let force = 0
  let frame = 0

  function tick() {
    // A loose spring: it overshoots a little when the pointer leaves
    speed = (speed + ((mouse ? 175 : 0) - force) * 0.05) * 0.84
    force += speed
    const settled = !mouse && Math.abs(force) < 0.3 && Math.abs(speed) < 0.3
    if (settled) force = speed = 0
    words.forEach(({ svg, parts, pull }, i) => {
      const box = svg.getBoundingClientRect()
      const view = svg.viewBox.baseVal
      const k = view.width / box.width
      if (mouse) {
        const x = (mouse.x - box.left) * k + view.x
        const y = (mouse.y - box.top) * k + view.y
        pull.x += (x - pull.x) * (pull.force ? 0.16 : 1)
        pull.y += (y - pull.y) * (pull.force ? 0.16 : 1)
      }
      pull.force = force
      const d = drawWord(i, pull)
      for (const p of parts) p.setAttribute('d', d[p.dataset.part as keyof typeof d])
    })
    const quiet = mouse && Math.abs(speed) < 0.05 && words.every((w) => {
      const v = w.svg.viewBox.baseVal
      const b = w.svg.getBoundingClientRect()
      return Math.abs((mouse!.x - b.left) * (v.width / b.width) + v.x - w.pull.x) < 0.5
    })
    frame = settled || quiet ? 0 : requestAnimationFrame(tick)
  }
  const wake = () => { if (!frame) frame = requestAnimationFrame(tick) }
  addEventListener('pointermove', (e) => {
    const box = hero.getBoundingClientRect()
    const inside = e.pointerType === 'mouse' && box.bottom > 0 && e.clientY < box.bottom && !('drag' in document.documentElement.dataset)
    if (!inside && !mouse) return
    mouse = inside ? { x: e.clientX, y: e.clientY } : null
    wake()
  }, { signal: off.signal, passive: true })
  document.documentElement.addEventListener('pointerleave', () => { mouse = null; wake() }, { signal: off.signal })
  return () => { off.abort(); cancelAnimationFrame(frame) }
}
