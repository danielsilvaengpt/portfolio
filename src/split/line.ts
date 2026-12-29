// One vertical line for the whole site: what is seen on its left, how it was made on its right.
// It follows the scroll, so every picture is swept once, until somebody takes hold of it.

import { isStill, line } from './motion'

type Stop = { y: number; x: number }
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))
const REST = 0.6

export function startLine(root: HTMLElement, handle: HTMLElement, pill: HTMLElement) {
  const still = isStill()
  const behinds = [...document.querySelectorAll<HTMLElement>('[data-behind]')]
  const figures = [...root.querySelectorAll<HTMLElement>('[data-figure]')]
  const boards = [...document.querySelectorAll<HTMLElement>('[data-board]')]
  const off = new AbortController()
  const on = { signal: off.signal }

  let stops: Stop[] = []
  let sweeps: { board: HTMLElement; top: number; extra: number }[] = []
  let width = innerWidth
  let half = 0
  let x = still ? REST : 1
  let held: { x: number; y: number; stay: boolean } | null = null
  let intro = !still
  let ready = still
  let last = 0
  let frame = 0
  let glow = 0
  const beam = handle.querySelector<HTMLElement>('.beam')!

  const top = (el: Element) => el.getBoundingClientRect().top + scrollY

  const wide = (figure: HTMLElement) => (figure.firstElementChild as HTMLElement).offsetWidth > figure.offsetWidth + 1

  function measure() {
    width = document.documentElement.clientWidth
    half = pill.offsetWidth / 2 + 12
    const vh = innerHeight
    const end = document.documentElement.scrollHeight - vh
    stops = [{ y: 0, x: REST }]
    figures.forEach((f, i) => {
      const a = top(f)
      const [from, to] = i % 2 ? [0.14, 0.86] : [0.86, 0.14]
      // Narrow screens: first the sweep, then the drawing behind passes by (see draw)
      if (wide(f)) stops.push({ y: a - vh * 0.5, x: 0.94 }, { y: a - vh * 0.24, x: 0.03 }, { y: a, x: 0.03 })
      else stops.push({ y: a - vh * 0.62, x: from }, { y: a + f.offsetHeight - vh * 0.45, x: to })
    })
    // Where there is only text to read, the line waits in the margin
    const path = root.querySelector('#percurso')
    const margin = 1 - (path ? parseFloat(getComputedStyle(path).paddingRight) / 2 : 0) / width
    if (path) stops.push({ y: top(path) - vh * 0.1, x: margin })
    stops.push({ y: end - vh * 0.6, x: margin }, { y: end - 100, x: 0 })
    stops = stops.filter((s, i) => !i || s.y > 0)
    sweeps = boards.map((board) => {
      const box = board.parentElement!
      return { board, top: top(box), extra: board.offsetWidth - box.offsetWidth }
    })
    wake()
  }

  function planned() {
    if (still) return REST
    const y = scrollY
    for (let i = 1; i < stops.length; i++) {
      const a = stops[i - 1]
      const b = stops[i]
      if (y <= b.y) {
        const t = clamp((y - a.y) / Math.max(1, b.y - a.y), 0, 1)
        return a.x + (b.x - a.x) * t * t * (3 - 2 * t)
      }
    }
    return stops.at(-1)?.x ?? REST
  }

  function draw() {
    const px = Math.round(x * width * 2) / 2
    for (const b of behinds) {
      b.style.transform = `translate3d(${px}px,0,0)`
      ;(b.firstElementChild as HTMLElement).style.transform = `translate3d(${-px}px,0,0)`
    }
    handle.style.transform = `translate3d(${px}px,0,0)`
    handle.classList.toggle('at-edge', px < 2 || px > width - 2)
    // The line reaches the edge of the screen; its handle stays in reach
    pill.style.transform = `translate(calc(-50% + ${clamp(px, half, width - half) - px}px), 0)`
    const value = Math.round(x * 100)
    if (handle.ariaValueNow !== String(value)) handle.setAttribute('aria-valuenow', String(value))
    // On narrow screens the pictures are wider than the screen and pass by as they are read
    for (const s of sweeps) {
      if (s.extra <= 1) { s.board.style.transform = ''; continue }
      const t = still ? 0 : clamp((scrollY + innerHeight * 0.17 - s.top) / (innerHeight * 0.18), 0, 1)
      s.board.style.transform = `translate3d(${-s.extra * t}px,0,0)`
    }
  }

  function tick(now: number) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016)
    last = now
    if (held && !held.stay && !still && Math.abs(scrollY - held.y) > innerHeight * 0.7) held = null
    const before = x
    const goal = held ? held.x : ready ? planned() : 1
    const rest = goal - x
    x = still || dragging ? goal : x + rest * (1 - Math.exp(-dt * (intro ? 2.6 : 9)))
    if (intro && ready && Math.abs(rest) < 0.004) intro = false
    if (Math.abs(goal - x) < 0.0004) x = goal
    // The faster the line goes, the further its light reaches
    const pace = Math.min(1, Math.abs(x - before) / dt / 1.2)
    glow += (Math.max(pace, dragging ? 0.45 : 0) - glow) * Math.min(1, dt * 7)
    if (glow < 0.004) glow = 0
    line.pace = pace
    line.x = x * width
    line.moved()
    beam.style.transform = `scaleX(${(1 + glow * 1.5).toFixed(3)})`
    beam.style.opacity = (0.5 + glow * 0.5).toFixed(3)
    draw()
    frame = x === goal && !dragging && !glow ? 0 : requestAnimationFrame(tick)
  }
  function wake() {
    if (!frame) { last = performance.now(); frame = requestAnimationFrame(tick) }
  }
  /** stay: a side was chosen, so the scroll does not take the line back */
  function hold(to: number, stay = false) {
    intro = false
    ready = true
    held = { x: clamp(to, 0, 1), y: scrollY, stay }
    wake()
  }

  // Dragging: the handle, the line, or any picture
  let dragging = false
  function grab(el: HTMLElement, isPicture: boolean) {
    let from = 0
    let start = 0
    let moved = false
    let id = -1
    let side: HTMLElement | null = null
    el.addEventListener('pointerdown', (e) => {
      if (e.button) return
      id = e.pointerId; from = e.clientX; start = x; moved = false
      if (isPicture) return
      side = (e.target as HTMLElement).closest('[data-to]')
      e.preventDefault()
      handle.focus({ preventScroll: true })
      el.setPointerCapture(id)
    }, on)
    el.addEventListener('pointermove', (e) => {
      if (e.pointerId !== id) return
      if (!moved && Math.abs(e.clientX - from) < 4) return
      if (!moved) { moved = true; dragging = true; el.setPointerCapture(id); document.documentElement.dataset.drag = '' }
      hold(start + (e.clientX - from) / width)
    }, on)
    const drop = (e: PointerEvent) => {
      if (e.pointerId !== id) return
      id = -1
      dragging = false
      delete document.documentElement.dataset.drag
      if (moved || e.type !== 'pointerup') return
      if (isPicture) hold(e.clientX / width)
      else if (side) hold(Number(side.dataset.to), true)
    }
    el.addEventListener('pointerup', drop, on)
    el.addEventListener('pointercancel', drop, on)
  }
  grab(handle, false)
  document.querySelectorAll<HTMLElement>('[data-figure]').forEach((f) => grab(f, true))

  handle.addEventListener('keydown', (e) => {
    const step = e.shiftKey ? 0.2 : 0.05
    const now = held?.x ?? x
    const to = { ArrowLeft: now - step, ArrowDown: now - step, ArrowRight: now + step, ArrowUp: now + step, Home: 0, End: 1 }[e.key]
    if (to === undefined) return
    e.preventDefault()
    hold(to, to <= 0 || to >= 1)
  }, on)
  // Whoever moves with the keyboard sees where they are: the line uncovers it
  document.addEventListener('focusin', (e) => {
    const el = e.target as HTMLElement
    if (el === handle || !el.matches(':focus-visible') || el.closest('[data-over]')) return
    const right = (el.getBoundingClientRect().right + 16) / width
    if (right > x) hold(right)
  }, on)

  addEventListener('scroll', wake, { ...on, passive: true })
  const observer = new ResizeObserver(measure)
  observer.observe(root)
  addEventListener('resize', measure, on)
  measure()
  draw()
  const timer = setTimeout(() => { ready = true; wake() }, 450)

  return () => {
    off.abort()
    observer.disconnect()
    clearTimeout(timer)
    cancelAnimationFrame(frame)
  }
}
