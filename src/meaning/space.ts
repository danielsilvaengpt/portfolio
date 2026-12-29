// The page's vocabulary, laid out so that words with close meanings sit close together.
// Skills are real buttons that fly from here to their place in the page; the rest is drawn on a canvas.
import data from './meaning.json'
import { SKILLS } from '../data/skills.ts'

export type Lang = 'pt' | 'en'
const N = SKILLS.length
/** How far the camera moves into the words on the way to the first section */
const TRAVEL = 0.75
const COUNT = data.xyz.length
const FONT = '"Archivo Variable", system-ui, sans-serif'
const BASE = 26
const BLURS = [0, 1.5, 4, 9]

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x))
const mix = (a: number, b: number, t: number) => a + (b - a) * t
const smooth = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a))
  return t * t * (3 - 2 * t)
}

/** How strongly every word answers to each skill, from 0 to 1 */
const PULL = data.near.map((row, i) => {
  const top = Math.max(...row.filter((_, j) => j !== i))
  return row.map((v, j) => (j === i ? 1 : clamp((v - 0.16) / (top - 0.16)) ** 1.6))
})
/** Skills the space lingers on by itself, to show how it works */
const TOUR = ['agents', 'embeddings', 'python', 'process', 'dl', 'etl', 'react', 'fusion'].map((id) =>
  SKILLS.findIndex((s) => s.id === id),
)

interface Sprite {
  image: HTMLCanvasElement
  w: number
  h: number
}

function paint(text: string, tint: string, blur: number, dpr: number): Sprite {
  const res = blur === 0 ? dpr : blur < 3 ? 1 : 0.5
  const pad = blur * 2.6 + 2
  const image = document.createElement('canvas')
  const ctx = image.getContext('2d')!
  ctx.font = `450 ${BASE}px ${FONT}`
  const w = ctx.measureText(text).width + pad * 2
  const h = BASE * 1.35 + pad * 2
  image.width = Math.ceil(w * res)
  image.height = Math.ceil(h * res)
  ctx.scale(res, res)
  ctx.font = `450 ${BASE}px ${FONT}`
  ctx.textBaseline = 'middle'
  ctx.fillStyle = tint
  if (blur) {
    // Only the shadow lands on the canvas: a blur that works in every browser
    ctx.shadowColor = tint
    ctx.shadowBlur = blur * 2 * res
    ctx.shadowOffsetX = 4000 * res
    ctx.fillText(text, pad - 4000, h / 2)
  } else ctx.fillText(text, pad, h / 2)
  return { image, w, h }
}

export interface Space {
  setLang: (lang: Lang) => void
  setPaused: (paused: boolean) => void
  dispose: () => void
}

export function createSpace(canvas: HTMLCanvasElement, first: Lang, still: boolean): Space {
  const ctx = canvas.getContext('2d')!
  const words = [...document.querySelectorAll<HTMLElement>('[data-word]')]
  const track = document.getElementById('percurso')!
  const contact = document.getElementById('contacto')!
  const name = document.querySelector<HTMLElement>('[data-hero=name]')!
  const foot = document.querySelector<HTMLElement>('[data-hero=foot]')!
  const leaving = [name, foot]
  const arriving = [...document.querySelectorAll<HTMLElement>('[data-arrive]')]

  let lang = first
  let sprites: Sprite[][] = []
  let w = 0
  let h = 0
  let dpr = 1
  let slots: { x: number; y: number; w: number; h: number }[] = []
  let trackTop = 1
  let trackEnd = 1
  let contactTop = 1
  let contactEnd = 1
  let contactBox = { x: 0, y: 0 }
  let nameBox = { right: 0, top: 0 }
  let footTop = 0

  const label = (i: number) => (i < N ? SKILLS[i][lang] : data.words[i - N][lang === 'pt' ? 0 : 1])
  const paintAll = () => {
    sprites = data.xyz.map(([x], i) => {
      // A trace of temperature: cool at one end of the space, warm at the other
      const t = clamp(x * 0.5 + 0.5)
      const tint = `rgb(${mix(188, 255, t)}, ${mix(208, 224, t)}, ${mix(255, 200, t)})`
      return BLURS.map((b) => paint(label(i), tint, b, dpr))
    })
  }
  const measure = () => {
    const top = (el: HTMLElement) => {
      let y = 0
      let x = 0
      for (let e: HTMLElement | null = el; e; e = e.offsetParent as HTMLElement | null) {
        y += e.offsetTop
        x += e.offsetLeft
      }
      return { x, y }
    }
    trackTop = Math.max(1, top(track).y - 64)
    trackEnd = top(track).y + track.offsetHeight
    contactTop = top(contact).y
    contactEnd = contactTop + contact.offsetHeight
    const inner = contact.firstElementChild as HTMLElement
    contactBox = { x: top(inner).x + inner.offsetWidth, y: top(inner).y }
    const letters = name.querySelector<HTMLElement>('[data-letters]') ?? name
    nameBox = { right: top(letters).x + letters.offsetWidth, top: top(name).y }
    footTop = top(foot).y
    // The column of words is sticky, so its resting place only counts before it starts to stick
    if (window.scrollY <= trackTop) slots = words.map((el) => ({ ...top(el), w: el.offsetWidth, h: el.offsetHeight }))
  }
  const resize = () => {
    const nw = canvas.clientWidth
    const nh = canvas.clientHeight
    if (nw !== w || nh !== h) {
      w = nw
      h = nh
      const ratio = Math.min(2, window.devicePixelRatio || 1)
      if (ratio !== dpr || !sprites.length) {
        dpr = ratio
        paintAll()
      }
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
    }
    measure()
    wake()
  }

  let paused = still
  let frame = 0
  let last = 0
  let time = 0
  let intro = still ? 1 : 0
  let hover = -1
  let tour = 0
  let focus = -1
  let held = 0
  const lit = new Float32Array(COUNT).fill(0.5)
  const drawn = new Float32Array(COUNT)
  /** The word in focus steps towards the reader */
  const lift = new Float32Array(COUNT)
  const pointer = { x: -1e4, y: -1e4, nx: 0, ny: 0, sx: 0, sy: 0 }
  const order = Array.from({ length: COUNT }, (_, i) => i)
  const pos = new Float32Array(COUNT * 4)
  /** Fades out words that would print over others */
  const seen = new Float32Array(COUNT)
  /** Nudges that keep the skills from touching each other */
  const nudge = new Float32Array(N * 2)
  const taken: number[] = []
  let landed = false
  let shown = { gone: -1, come: -1 }

  const draw = (now: number) => {
    frame = 0
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016)
    last = now
    const y = window.scrollY
    const p = still ? 1 : clamp(y / trackTop)
    const tall = w < h * 1.05
    const end = smooth(contactTop - h * 0.75, contactTop - h * 0.1, y)
    const quiet = smooth(trackEnd - h * 0.6, trackEnd, y) * 0.2
    const opening = 1 - smooth(still ? 0.2 : 0.6, still ? 0.8 : 0.98, clamp(y / trackTop))
    const alpha = Math.max(opening, end, quiet)
    const atEnd = opening === 0

    if (!paused) time += dt
    intro = Math.min(1, intro + dt / 2.8)
    pointer.sx += (pointer.nx - pointer.sx) * (1 - Math.exp(-dt * 4))
    pointer.sy += (pointer.ny - pointer.sy) * (1 - Math.exp(-dt * 4))

    // Which word has the floor
    if (hover >= 0 && p < 0.9) focus = hover
    else if (still || paused || p > 0.25 || intro < 1) focus = -1
    else {
      held += dt
      if (held > 4.2) {
        held = 0
        tour = (tour + 1) % TOUR.length
      }
      focus = held < 3.1 ? TOUR[tour] : -1
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, w, h)

    const cx = (tall ? 0.5 : atEnd ? 0.76 : 0.56) * w
    const cy = tall ? (atEnd ? contactTop - y + (contactBox.y - contactTop) * 0.52 : 64 + (nameBox.top - 64) * 0.5) : (atEnd ? 0.48 : 0.42) * h
    const rx = (tall ? 0.4 : atEnd ? 0.24 : 0.37) * w
    const ry = (tall ? 0.2 : 0.31) * h
    const yaw = Math.sin(time * 0.09) * 0.45 + pointer.sx * 0.22
    const pitch = Math.sin(time * 0.07 + 1) * 0.12 - pointer.sy * 0.12
    const [cy1, sy1, cp, sp] = [Math.cos(yaw), Math.sin(yaw), Math.cos(pitch), Math.sin(pitch)]
    const size = tall ? 11.5 : clamp(w / 95, 13, 18)
    const out = 1 - (1 - intro) ** 4
    const f = focus < 0 ? null : data.xyz[focus]

    for (let i = 0; i < COUNT; i++) {
      let [x, yy, z] = data.xyz[i]
      const pull = focus < 0 ? 0 : PULL[focus][i]
      // Light travels outwards from the word in focus
      const goal = focus < 0 ? (i < N ? 0.8 : 0.5) : 0.13 + 0.87 * pull
      const wave = f ? 5 / (1 + 1.6 * Math.hypot(x - f[0], yy - f[1], z - f[2])) : 2.5
      lit[i] += (goal - lit[i]) * (1 - Math.exp(-dt * wave))
      drawn[i] += ((f && i !== focus ? pull * 0.3 : 0) - drawn[i]) * (1 - Math.exp(-dt * 2.2))
      lift[i] += ((i === focus ? 1 : 0) - lift[i]) * (1 - Math.exp(-dt * 3.5))
      if (f && drawn[i] > 0.001) {
        x = mix(x, f[0], drawn[i])
        yy = mix(yy, f[1], drawn[i])
        z = mix(z, f[2], drawn[i])
      }
      const spread = mix(2.4 + (i % 7) * 0.2, 1, out)
      const x1 = (x * cy1 + z * sy1) * spread
      const z1 = -x * sy1 + z * cy1
      const y1 = (yy * cp - z1 * sp) * spread
      const z2 = yy * sp + z1 * cp
      const depth = mix(0.92 - z2 * 0.42, 0.56, lift[i]) - (atEnd ? 0 : p * TRAVEL) + (1 - out) * 1.2
      pos[i * 4] = cx + (x1 * rx) / depth
      pos[i * 4 + 1] = cy + (y1 * ry) / depth
      pos[i * 4 + 2] = depth
      const near = Math.exp(-((pos[i * 4] - pointer.x) ** 2 + ((pos[i * 4 + 1] - pointer.y) * 1.5) ** 2) / 16000)
      pos[i * 4 + 3] = clamp(lit[i] + near * 0.4)
    }

    const wordScale = (i: number) => (size * 1.12 * (0.92 / Math.max(0.55, pos[i * 4 + 2] + p * TRAVEL))) / 16
    if (p < 1 && slots.length === N) {
      const give = 1 - Math.exp(-dt * 18)
      const half = slots.map((slot, i) => (slot.w * wordScale(i)) / 2)
      for (let k = 0; k < N * 2; k++) nudge[k] *= 0.99
      for (let pass = 0; pass < 3; pass++) {
        for (let i = 0; i < N; i++) {
          for (let j = i + 1; j < N; j++) {
            const dx = pos[i * 4] + nudge[i * 2] - pos[j * 4] - nudge[j * 2]
            const dy = pos[i * 4 + 1] + nudge[i * 2 + 1] - pos[j * 4 + 1] - nudge[j * 2 + 1]
            const ox = half[i] + half[j] + 14 - Math.abs(dx)
            const oy = 13 * (wordScale(i) + wordScale(j)) - Math.abs(dy)
            if (ox <= 0 || oy <= 0) continue
            // Part along the shorter way out
            const side = ox < oy * 2.5
            const step = Math.min(side ? ox : oy, 24) * 0.5 * give * ((side ? dx : dy) < 0 ? -1 : 1)
            nudge[i * 2 + (side ? 0 : 1)] += step
            nudge[j * 2 + (side ? 0 : 1)] -= step
          }
        }
        // Inside the frame, and clear of the opening text
        for (let i = 0; i < N; i++) {
          const px = pos[i * 4] + nudge[i * 2]
          const py = pos[i * 4 + 1] + nudge[i * 2 + 1]
          nudge[i * 2] += (clamp(px, half[i] + 14, w - half[i] - 14) - px) * give
          const up = py - (nameBox.top - 24)
          const right = nameBox.right + 30 - (px - half[i])
          if (up > 0 && (tall || right > 0)) {
            if (tall || up < right) nudge[i * 2 + 1] -= up * give
            else nudge[i * 2] += right * give
          } else nudge[i * 2 + 1] += (clamp(py, 92, footTop - 44) - py) * give
        }
      }
    }

    /** 0 where the page has its own text to show */
    const clearAt = (x: number, sy: number) => {
      if (atEnd) return (1 - smooth(contactEnd - y - 60, contactEnd - y - 10, sy)) * (tall ? 1 - smooth(contactBox.y - y - 70, contactBox.y - y - 20, sy) : smooth(contactBox.x + 10, contactBox.x + 110, x))
      const besideName = 1 - smooth(nameBox.right + 20, nameBox.right + 90, x)
      const low = smooth(nameBox.top - 34, nameBox.top - 8, sy) * (tall ? 1 : besideName)
      return 1 - Math.max(low, smooth(footTop - 60, footTop - 20, sy)) * (still ? 1 : 1 - smooth(0.12, 0.4, p))
    }

    // Skills first, then the rest from bright to dim; whoever finds their place taken steps back
    if (alpha > 0.004) {
      taken.length = 0
      order.sort((a, b) => (a < N ? -1 : 0) - (b < N ? -1 : 0) || pos[b * 4 + 3] - pos[a * 4 + 3] || a - b)
      for (const i of order) {
        const s = sprites[i][0]
        const k = ((size / BASE) * 0.92) / Math.max(0.16, pos[i * 4 + 2])
        const hw = (i < N && !atEnd ? slots[i]?.w * wordScale(i) || 0 : s.w * k) / 2 + 5
        const hh = s.h * k * 0.36 + 2
        const px = pos[i * 4] + (i < N && !atEnd ? nudge[i * 2] : 0)
        const py = pos[i * 4 + 1] + (i < N && !atEnd ? nudge[i * 2 + 1] : 0)
        let free = true
        for (let t = 0; t < taken.length && free; t += 4)
          free = Math.abs(px - taken[t]) > hw + taken[t + 2] || Math.abs(py - taken[t + 1]) > hh + taken[t + 3]
        if (free || (i < N && !atEnd)) taken.push(px, py, hw, hh)
        const goal = free ? 1 : 0
        seen[i] = still ? goal : seen[i] + (goal - seen[i]) * (1 - Math.exp(-dt * 4))
      }
    }

    if (alpha > 0.004) {
      order.sort((a, b) => pos[b * 4 + 2] - pos[a * 4 + 2])
      for (const i of order) {
        if (i < N && !atEnd && !still) continue
        if (tall && i >= N && i % 2) continue
        const depth = pos[i * 4 + 2]
        if (depth < 0.16) continue
        const scale = (size / BASE) * (0.92 / depth)
        const sx = pos[i * 4]
        const sy = pos[i * 4 + 1]
        const a = alpha * clearAt(sx + (atEnd && !tall ? -sprites[i][0].w * scale * 0.5 : 0), sy) * seen[i] * pos[i * 4 + 3] * clamp((depth - 0.16) * 4) * clamp(1.75 - depth, 0.2, 1) * smooth(0, 0.6, out)
        if (a < 0.01) continue
        const soft = clamp(Math.abs(depth - 0.85) * 4 - 0.7 + (quiet === alpha ? 2 : 0), 0, BLURS.length - 1.001)
        const level = Math.floor(soft)
        const part = soft - level
        for (const [l, share] of [[level, 1 - part], [level + 1, part]]) {
          if (share < 0.02) continue
          const s = sprites[i][l]
          ctx.globalAlpha = a * share
          ctx.drawImage(s.image, sx - (s.w * scale) / 2, sy - (s.h * scale) / 2, s.w * scale, s.h * scale)
        }
      }
    }

    // The opening text makes way for the words, and the page waits for them to land
    if (!still) {
      const gone = smooth(0.1, 0.45, p)
      const come = smooth(0.62, 0.95, p)
      if (gone !== shown.gone) for (const el of leaving) el.style.opacity = String(1 - gone)
      if (come !== shown.come) for (const el of arriving) el.style.opacity = String(come)
      shown = { gone, come }
    }

    // The skills fly from the space to their place in the page
    if (p < 1 && slots.length === words.length) {
      landed = false
      words.forEach((el, i) => {
        const s = slots[i]
        const e = smooth(0, 1, clamp(p * 1.3 - (i / N) * 0.3))
        const scale = mix(wordScale(i), 1, e)
        const tx = mix(pos[i * 4] + nudge[i * 2] - (s.w * scale) / 2, s.x, e)
        const ty = mix(pos[i * 4 + 1] + nudge[i * 2 + 1], s.y - y + s.h / 2, e)
        el.style.transform = `translate3d(${(tx - s.x).toFixed(1)}px, ${(ty - (s.y - y + s.h / 2)).toFixed(1)}px, 0) scale(${scale.toFixed(3)})`
        el.style.opacity = mix(clamp(pos[i * 4 + 3] * 1.15 + 0.12) * smooth(0.1, 0.9, out), 1, e).toFixed(3)
      })
    } else if (!landed) {
      landed = true
      words.forEach((el) => {
        el.style.transform = ''
        el.style.opacity = ''
      })
    }

    const idle = (paused && intro === 1 && focus < 0) || (alpha <= 0.004 && p === 1)
    if (!document.hidden && !idle) frame = requestAnimationFrame(draw)
  }
  const wake = () => {
    if (frame) return
    last = performance.now()
    frame = requestAnimationFrame(draw)
  }

  const onMove = (e: PointerEvent) => {
    if (still || e.pointerType === 'touch') return
    Object.assign(pointer, { x: e.clientX, y: e.clientY, nx: (e.clientX / w) * 2 - 1, ny: (e.clientY / h) * 2 - 1 })
    wake()
  }
  const wordOf = (e: Event) => {
    const el = (e.target as HTMLElement).closest?.<HTMLElement>('[data-word]')
    return el ? Number(el.dataset.word) : -1
  }
  const onOver = (e: Event) => {
    const next = wordOf(e)
    if (next === hover) return
    hover = next
    held = 3.1
    wake()
  }

  const watch = new ResizeObserver(resize)
  watch.observe(canvas)
  watch.observe(document.body)
  // The letters of the name widen as they arrive
  watch.observe(name.querySelector('[data-letters]') ?? name)
  window.addEventListener('scroll', wake, { passive: true })
  window.addEventListener('pointermove', onMove, { passive: true })
  document.addEventListener('pointerover', onOver, { passive: true })
  document.addEventListener('visibilitychange', wake)
  resize()

  return {
    setLang: (next) => {
      if (next === lang) return
      lang = next
      paintAll()
      requestAnimationFrame(resize)
    },
    setPaused: (value) => {
      paused = value || still
      wake()
    },
    dispose: () => {
      cancelAnimationFrame(frame)
      frame = -1
      watch.disconnect()
      window.removeEventListener('scroll', wake)
      window.removeEventListener('pointermove', onMove)
      document.removeEventListener('pointerover', onOver)
      document.removeEventListener('visibilitychange', wake)
      for (const el of [...words, ...leaving, ...arriving]) {
        el.style.transform = ''
        el.style.opacity = ''
      }
    },
  }
}
