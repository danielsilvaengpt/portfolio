// The same calculation as the program: staggered rows of pins, and each takes the height
// of the closest point of the surface. Here the surface moves, and the pins follow it.

const U = 30
const V = 15
const MODEL = 0.5
const pins = Array.from({ length: V }, (_, v) => Array.from({ length: U }, (_, i) => ({ u: i + (v % 2 ? 0.5 : 0), v }))).flat()
export const COUNT = pins.length

const place = (u: number, v: number) => [92 + u * 32 + v * 9.5, 236 + v * 25 + (U - u) * 1.6] as const
const hill = (u: number, v: number, a: number, b: number, w: number, h: number) => h * Math.exp(-((u - a) ** 2 + (v - b) ** 2 * 1.5) / w)

interface State { t: number; rise: number; pu: number; pv: number; push: number }
function surface(s: State, u: number, v: number) {
  const a = s.t * 0.42
  const shape =
    hill(u, v, 9 + Math.sin(a) * 2.6, 6 + Math.cos(a * 0.8) * 1.6, 26, 150) +
    hill(u, v, 21 + Math.cos(a * 0.7) * 2.8, 9 + Math.sin(a * 0.9) * 1.8, 34, 112) +
    hill(u, v, 15, 1, 14, 40) +
    7 * Math.sin(u * 0.55 + s.t * 1.1) * Math.cos(v * 0.5 - s.t * 0.6)
  return 26 + s.rise * shape + hill(u, v, s.pu, s.pv, 9, s.push)
}
const nearest = (s: State, u: number, v: number) => surface(s, Math.round(u / MODEL) * MODEL, Math.round(v / MODEL) * MODEL)

const A = [205, 216, 246]
const B = [16, 52, 160]
const TINTS = Array.from({ length: 65 }, (_, i) => `rgb(${A.map((v, k) => Math.round(v + ((B[k] - v) * i) / 64)).join(' ')})`)
const tint = (t: number) => TINTS[Math.round(Math.min(1, Math.max(0, t)) * 64)]

function front(c: CanvasRenderingContext2D, s: State) {
  c.fillStyle = '#eef1f9'
  c.fillRect(0, 0, 1200, 684)
  const shade = c.createLinearGradient(-12, 0, 12, 0)
  shade.addColorStop(0, 'rgb(255 255 255 / 0.5)')
  shade.addColorStop(0.35, 'rgb(255 255 255 / 0)')
  shade.addColorStop(0.36, 'rgb(7 19 64 / 0)')
  shade.addColorStop(1, 'rgb(7 19 64 / 0.5)')
  c.strokeStyle = 'rgb(255 255 255 / 0.55)'
  c.lineWidth = 0.8
  for (const { u, v } of pins) {
    const z = nearest(s, u, v)
    const [x, y] = place(u, v)
    const t = (z - 20) / 150
    c.save()
    c.translate(x, y - z)
    c.beginPath()
    c.moveTo(-12, 0)
    c.lineTo(-12, z + 34)
    c.ellipse(0, z + 34, 12, 5, 0, Math.PI, 0, true)
    c.lineTo(12, 0)
    c.closePath()
    c.fillStyle = tint(t)
    c.fill()
    c.fillStyle = shade
    c.fill()
    c.beginPath()
    c.ellipse(0, 0, 12, 5.4, 0, 0, 7)
    c.fillStyle = tint(t * 0.72)
    c.fill()
    c.stroke()
    c.restore()
  }
}

function behind(c: CanvasRenderingContext2D, s: State) {
  c.clearRect(0, 0, 1200, 684)
  const tops = pins.map(({ u, v }) => { const [x, y] = place(u, v); const z = nearest(s, u, v); return { x, y, z } })
  c.lineWidth = 1.1
  c.strokeStyle = 'rgb(86 112 200 / 0.6)'
  c.beginPath()
  for (const p of tops) { c.moveTo(p.x, p.y); c.lineTo(p.x, p.y - p.z) }
  c.stroke()
  c.strokeStyle = '#6d88e2'
  c.beginPath()
  const go = (u: number, v: number, first: boolean) => { const [x, y] = place(u, v); c[first ? 'moveTo' : 'lineTo'](x, y - surface(s, u, v)) }
  for (let v = 0; v < V; v++) for (let i = 0; i < U * 2; i++) go(i / 2, v, !i)
  for (let u = 0; u < U; u++) for (let i = 0; i < V * 2 - 1; i++) go(u, i / 2, !i)
  c.stroke()
  // The higher the pin, the brighter its signal
  for (const p of tops) {
    const t = Math.min(1, Math.max(0, (p.z - 60) / 110))
    c.fillStyle = t > 0.4 ? '#8df0ff' : '#fff'
    c.beginPath()
    c.arc(p.x, p.y - p.z, 2.4 + t * 1.8, 0, 7)
    c.fill()
  }
  // The pin that the label talks about
  const [x, y] = place(9, 6)
  const z = nearest(s, 9, 6)
  c.strokeStyle = '#a9bcff'
  c.lineWidth = 1.8
  c.beginPath(); c.moveTo(x, y); c.lineTo(x, 70); c.lineTo(470, 70); c.stroke()
  c.fillStyle = '#fff'
  c.beginPath(); c.arc(x, y - z, 8, 0, 7); c.fill()
}

export function startPins() {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches
  const [a, b] = ['.front', '.behind'].map((side) => document.querySelector<HTMLCanvasElement>(`${side} [data-pins]`)!)
  const layers = [[a, front], [b, behind]] as const
  const off = new AbortController()
  const s: State = { t: 0, rise: still ? 1 : 0, pu: 15, pv: 7, push: 0 }
  let aim: { u: number; v: number } | null = null
  let seen = false
  let frame = 0
  let last = 0

  function paint() {
    for (const [canvas, draw] of layers) {
      const c = canvas.getContext('2d')!
      const k = canvas.width / 1200
      c.setTransform(k, 0, 0, k, 0, 0)
      draw(c, s)
    }
  }
  function tick(now: number) {
    const dt = Math.min(0.05, (now - last) / 1000)
    last = now
    s.t += dt
    s.rise += (1 - s.rise) * (1 - Math.exp(-dt * 1.7))
    s.push += ((aim ? 105 : 0) - s.push) * (1 - Math.exp(-dt * 5))
    if (aim) {
      const k = 1 - Math.exp(-dt * 9)
      s.pu += (aim.u - s.pu) * k
      s.pv += (aim.v - s.pv) * k
    }
    paint()
    frame = seen ? requestAnimationFrame(tick) : 0
  }
  function size() {
    const w = a.clientWidth
    const px = Math.round(w * Math.min(2, devicePixelRatio))
    for (const [canvas] of layers) { canvas.width = px; canvas.height = Math.round(px * 0.57) }
    paint()
  }
  const resize = new ResizeObserver(size)
  resize.observe(a)
  const watcher = new IntersectionObserver(([e]) => {
    seen = e.isIntersecting && !still
    if (seen && !frame) { last = performance.now(); frame = requestAnimationFrame(tick) }
  })
  watcher.observe(a)

  // Under the pointer, the pins rise
  for (const [canvas] of layers) {
    const box = canvas.closest<HTMLElement>('[data-figure]')!
    box.addEventListener('pointermove', (e) => {
      const r = canvas.getBoundingClientRect()
      const x = ((e.clientX - r.left) / r.width) * 1200
      const y = ((e.clientY - r.top) / r.height) * 684 + 60
      const v = (y - 236 - 1.6 * U + (x - 92) * 0.05) / 25.5
      aim = { u: (x - 92 - v * 9.5) / 32, v }
    }, { signal: off.signal, passive: true })
    for (const leave of ['pointerleave', 'pointercancel']) box.addEventListener(leave, () => { aim = null }, { signal: off.signal })
  }
  return () => { off.abort(); resize.disconnect(); watcher.disconnect(); seen = false; cancelAnimationFrame(frame) }
}
