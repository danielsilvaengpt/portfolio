// Decides, for every frame, which scene is lit, from the scroll position and the pointer.
import type { Stage } from './stage'

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x))
const smooth = (t: number) => t * t * (3 - 2 * t)
const step = (a: number, b: number, x: number) => smooth(clamp((x - a) / (b - a)))

export interface Director {
  /** Cut straight to a scene, instead of passing through those in between */
  jump(id: string): void
  setPaused(paused: boolean): void
  redraw(): void
  destroy(): void
}

interface Options {
  onScene: (scene: number) => void
  onReady: () => void
}

/** The lamp comes on in the wrong place, waits, and slides to where the name appears */
const INTRO = { start: [5.4, 2.0] as const, on: 1.1, wait: 1.7, end: 4.1 }

export function direct(stage: Stage, canvas: HTMLCanvasElement, { onScene, onReady }: Options): Director {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches
  const sections = [...document.querySelectorAll<HTMLElement>('[data-scene]')]
  const captions = sections.map((s) => s.querySelector<HTMLElement>('[data-caption]')!)
  const opening = document.querySelector<HTMLElement>('[data-opening]')
  const rail = document.querySelector<HTMLElement>('[data-rail]')
  const marker = document.querySelector<HTMLElement>('[data-marker]')
  const last = sections.length - 1

  let tops: number[] = []
  let screen = innerHeight
  let density = 1
  let quality = 1
  let paused = false
  let dirty = true
  let frame = 0
  let before = 0
  let time = 0
  let current = -1

  const measure = () => {
    screen = innerHeight
    tops = sections.map((s) => s.getBoundingClientRect().top + scrollY)
  }
  let sized = [0, 0]
  const size = () => {
    const w = canvas.clientWidth
    const h = canvas.clientHeight
    density = Math.min(devicePixelRatio, w < 800 ? 1.75 : 1.5) * quality
    if (sized[0] !== w || sized[1] !== h * density) stage.resize(w, h, density)
    sized = [w, h * density]
    dirty = true
  }

  /** 2.4 means: 40% of the way from scene 2 to scene 3 */
  const wanted = () => {
    let s = 0
    for (let i = 1; i < tops.length; i++) s += clamp((1 - (tops[i] - scrollY) / screen - 0.1) / 0.8)
    return s
  }

  measure()
  size()
  let s = wanted()
  let cut: { from: number; to: number; t: number } | null = null
  let intro = still || scrollY > screen * 0.3 ? INTRO.end : 0
  let hurry = 1

  // Pointer: moving it shifts the viewer, dragging it moves the lamp
  const eye = { x: 0, y: 0, tx: 0, ty: 0 }
  const lamp = { x: 0, y: 0, vx: 0, vy: 0 }
  let drag: { x: number; y: number; fromX: number; fromY: number; id: number } | null = null
  const lit = () => sections[Math.round(s)]?.dataset.lamp !== undefined

  const down = (e: PointerEvent) => {
    hurry = 4
    if (e.button || !lit() || (e.target as Element).closest('a,button,summary,header,h1,h2,p')) return
    drag = { x: e.clientX, y: e.clientY, fromX: lamp.x, fromY: lamp.y, id: e.pointerId }
    if (e.pointerType === 'mouse') { e.preventDefault(); document.documentElement.dataset.drag = '' }
  }
  const move = (e: PointerEvent) => {
    if (e.pointerType === 'mouse' && !still) {
      eye.tx = (e.clientX / innerWidth) * 2 - 1
      eye.ty = 1 - (e.clientY / innerHeight) * 2
    }
    if (!drag || drag.id !== e.pointerId) return
    const reach = innerWidth < 800 ? 6 : 15
    lamp.x = clamp(drag.fromX + ((e.clientX - drag.x) / innerWidth) * reach, -14, 14)
    lamp.y = clamp(drag.fromY - ((e.clientY - drag.y) / innerHeight) * 7, -5, 6)
    lamp.vx = lamp.vy = 0
    dirty = true
  }
  const up = () => { drag = null; delete document.documentElement.dataset.drag }
  const rush = () => { hurry = 4 }

  function captionsAt(a: number, b: number, mix: number) {
    captions.forEach((c, i) => {
      let o = a === b ? Number(i === a) : i === a ? 1 - step(0.02, 0.3, mix) : i === b ? step(0.7, 0.96, mix) : 0
      if (i === 0) o *= step(INTRO.end - 1.1, INTRO.end - 0.3, intro)
      c.style.opacity = o.toFixed(3)
      c.style.pointerEvents = o > 0.5 ? '' : 'none'
    })
    if (opening) opening.style.opacity = (step(0.3, 1, intro) * (1 - step(INTRO.end - 1.6, INTRO.end - 0.9, intro)) * (a === 0 ? 1 - step(0, 0.2, mix) : 0)).toFixed(3)
    const place = a + (b - a) * smooth(mix)
    if (rail) {
      const o = step(0.7, 1, place) * (1 - step(5, 5.3, place))
      rail.style.opacity = o.toFixed(3)
      rail.style.visibility = o < 0.02 ? 'hidden' : 'visible'
    }
    if (marker) marker.style.transform = `translateX(${(clamp(place - 1, 0, 4) * 100).toFixed(2)}%)`
  }

  // Lower the resolution when the machine cannot keep up
  let slow = 0
  let weak = false // draw only when something happens
  let counted = 0
  let drew = false
  const pace = (dt: number) => {
    if (dt > 2) return // the tab was in the background
    slow += dt
    if (++counted < 45 && slow < 1.2) return
    const mean = slow / counted
    slow = counted = 0
    if (mean < 1 / 42) return
    if (quality > 0.45) { quality *= mean > 1 / 24 ? 0.65 : 0.82; size() }
    else if (mean > 1 / 20) weak = true
  }

  function tick(now: number) {
    frame = requestAnimationFrame(tick)
    const raw = before ? (now - before) / 1000 : 0
    before = now
    const dt = Math.min(raw, 0.05)

    // Before drawing: a new size empties the canvas
    if (raw && drew) pace(raw)
    drew = false

    const target = wanted()
    if (!cut && Math.abs(target - s) > 1.35) cut = { from: Math.round(s), to: Math.round(target), t: 0 }
    let [a, b, mix] = [0, 0, 0]
    if (cut) {
      if (Math.abs(target - cut.to) > 1) cut = { from: cut.t > 0.5 ? cut.to : cut.from, to: Math.round(target), t: 0 }
      cut.t = still ? 1 : Math.min(1, cut.t + dt / 1.5)
      ;[a, b, mix] = [cut.from, cut.to, cut.t]
      dirty = true
      if (cut.t >= 1 || cut.from === cut.to) { s = cut.to; cut = null }
    }
    if (!cut && !mix) {
      const old = s
      s = still ? Math.round(target) : s + (target - s) * (1 - Math.exp(-dt * 7))
      if (Math.abs(target - s) < 0.0008) s = target
      if (s !== old) dirty = true
      a = Math.min(last, Math.floor(s))
      b = Math.min(last, a + 1)
      mix = s - a
      if (!mix) b = a
    }

    if (intro < INTRO.end) { intro = Math.min(INTRO.end, intro + dt * hurry); dirty = true }
    const pull = 1 - step(INTRO.wait, INTRO.end, intro)
    if (!drag && (lamp.x || lamp.y || lamp.vx || lamp.vy)) {
      // A spring takes the lamp back to its place
      lamp.vx += (-lamp.x * 26 - lamp.vx * 8) * dt
      lamp.vy += (-lamp.y * 26 - lamp.vy * 8) * dt
      lamp.x += lamp.vx * dt
      lamp.y += lamp.vy * dt
      if (Math.hypot(lamp.x, lamp.y, lamp.vx, lamp.vy) < 0.002) lamp.x = lamp.y = lamp.vx = lamp.vy = 0
      dirty = true
    }
    const ex = eye.tx - eye.x
    const ey = eye.ty - eye.y
    if (Math.abs(ex) + Math.abs(ey) > 0.002) {
      eye.x += ex * (1 - Math.exp(-dt * 3))
      eye.y += ey * (1 - Math.exp(-dt * 3))
      dirty = true
    }
    if (!paused && !still && !weak) { time += dt; dirty = true }

    const scene = mix > 0.5 ? b : a
    if (scene !== current) { current = scene; onScene(scene) }
    if (!dirty) return
    dirty = false
    captionsAt(a, b, mix)
    const on = step(0.15, INTRO.on, intro)
    // The lamp flickers once as it warms up
    const flicker = intro < INTRO.on ? 0.75 + 0.25 * Math.sign(Math.sin(intro * 47)) * (1 - on) + 0.25 * on : 1
    stage.draw({
      a, b, mix, time,
      light: [lamp.x + INTRO.start[0] * pull * (innerWidth < innerHeight ? 0.45 : 1), lamp.y + INTRO.start[1] * pull * (innerWidth < innerHeight ? 0.2 : 1)],
      eye: [eye.x, eye.y],
      power: on * flicker,
    })
    drew = true
  }

  const resized = () => { measure(); size() }
  const watch = new ResizeObserver(measure)
  watch.observe(document.body)
  addEventListener('resize', resized)
  addEventListener('pointerdown', down)
  addEventListener('pointermove', move, { passive: true })
  addEventListener('pointerup', up)
  addEventListener('pointercancel', up)
  addEventListener('wheel', rush, { passive: true })
  addEventListener('keydown', rush)
  frame = requestAnimationFrame((now) => { tick(now); onReady() })

  return {
    jump(id) {
      const i = sections.findIndex((x) => x.id === id)
      if (i < 0) return
      measure()
      const to = Math.max(0, tops[i])
      if (Math.abs(i - s) > 0.02) cut = { from: Math.round(s), to: i, t: 0 }
      hurry = 4
      scrollTo({ top: to, behavior: 'instant' })
    },
    setPaused(next) { paused = next },
    redraw() { measure(); dirty = true },
    destroy() {
      cancelAnimationFrame(frame)
      watch.disconnect()
      removeEventListener('resize', resized)
      removeEventListener('pointerdown', down)
      removeEventListener('pointermove', move)
      removeEventListener('pointerup', up)
      removeEventListener('pointercancel', up)
      removeEventListener('wheel', rush)
      removeEventListener('keydown', rush)
    },
  }
}
