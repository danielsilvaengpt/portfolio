// Every shape is a cloud of steel filings: where each one lies, which way it points, how long it is.

export const FIELD = 0
export const DRIFT = 1
export const BOWL = 2
export const PINS = 3
export const PROCESS = 4
export const SNOWFLAKE = 5
export const LESION = 6
export const AT = 7
export const SHAPE_COUNT = 8

type V3 = [number, number, number]
type Put = (i: number, p: V3, d: V3, size?: number) => void

/** Small seeded generator, so the forms are the same on every visit */
function rng(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const TAU = Math.PI * 2

function drift(n: number, put: Put) {
  const r = rng(11)
  for (let i = 0; i < n; i++) {
    const x = (r() - 0.5) * 17
    const y = (r() - 0.5) * 9
    const a = Math.sin(x * 0.45) * 0.7 + Math.cos(y * 0.7) * 0.5
    put(i, [x, y, -1.5 - r() * 3], [Math.cos(a), Math.sin(a), (r() - 0.5) * 0.4], 0.75)
  }
}

/** Mise: several strands wind down into one bowl */
function bowl(n: number, put: Put) {
  const r = rng(22)
  for (let i = 0; i < n; i++) {
    const k = i / n
    const phi = r() * TAU
    if (k < 0.52) {
      const th = Math.acos(1 - r() * 0.97)
      const rad = 1.4 * Math.sin(th)
      put(i, [rad * Math.cos(phi), -0.15 - 1.1 * Math.cos(th), rad * Math.sin(phi)], [-Math.sin(phi), 0, Math.cos(phi)])
    } else if (k < 0.62) {
      const rad = 1.42 + (r() - 0.5) * 0.07
      put(i, [rad * Math.cos(phi), -0.13 + (r() - 0.5) * 0.06, rad * Math.sin(phi)], [-Math.sin(phi), 0, Math.cos(phi)], 1.1)
    } else {
      const strand = Math.floor(r() * 5)
      const t = r()
      const a = (strand / 5) * TAU + t * 4.4
      const rad = 0.16 + 0.95 * Math.pow(t, 1.5)
      const thick = 0.05 + t * 0.05
      put(
        i,
        [rad * Math.cos(a) + (r() - 0.5) * thick, -0.75 + t * 2.4 + (r() - 0.5) * thick, rad * Math.sin(a) + (r() - 0.5) * thick],
        [-Math.sin(a) * rad * 4.4, 2.4, Math.cos(a) * rad * 4.4],
      )
    }
  }
}

/** CNC: a bed of pins raised into a formed surface */
function pins(n: number, put: Put) {
  const r = rng(33)
  const side = 18
  const step = 3.1 / side
  for (let i = 0; i < n; i++) {
    const c = i % (side * side)
    const x = ((c % side) - (side - 1) / 2) * step
    const z = (Math.floor(c / side) - (side - 1) / 2) * step
    const h =
      1.25 * Math.exp(-((x + 0.4) ** 2 + (z + 0.1) ** 2) / 0.5) +
      0.7 * Math.exp(-((x - 0.85) ** 2 + (z - 0.6) ** 2) / 0.3)
    const top = -0.55 + h
    const a = r() * TAU
    if (r() < 0.62) {
      // The cap: a small brushed disc that catches the light
      const q = Math.sqrt(r()) * step * 0.36
      put(i, [x + q * Math.cos(a), top + 0.02, z + q * Math.sin(a)], [-Math.sin(a), 0.05, Math.cos(a)], 0.55)
    } else {
      const q = step * 0.27
      put(i, [x + q * Math.cos(a), -1 + r() * (top + 1), z + q * Math.sin(a)], [0, 1, 0], 0.95)
    }
  }
}

type Seg = [number, number, number, number]

/** Spreads filings along line segments, in proportion to their length */
function alongSegments(n: number, put: Put, segs: Seg[], tube: number, layers: number[], seed: number) {
  const r = rng(seed)
  const len = segs.map(([a, b, c, d]) => Math.hypot(c - a, d - b))
  const total = len.reduce((a, b) => a + b, 0)
  let s = 0
  let used = 0
  for (let i = 0; i < n; i++) {
    const at = ((i + r()) / n) * total
    while (s < segs.length - 1 && at > used + len[s]) used += len[s++]
    const [x0, y0, x1, y1] = segs[s]
    const t = Math.min(1, Math.max(0, (at - used) / len[s]))
    const a = r() * TAU
    const q = Math.sqrt(r()) * tube
    const dx = (x1 - x0) / len[s]
    const dy = (y1 - y0) / len[s]
    put(
      i,
      [x0 + (x1 - x0) * t - dy * Math.cos(a) * q, y0 + (y1 - y0) * t + dx * Math.cos(a) * q, layers[i % layers.length] + Math.sin(a) * q],
      [dx, dy, (r() - 0.5) * 0.25],
    )
  }
}

const poly = (pts: [number, number][], closed = true): Seg[] =>
  pts.slice(0, closed ? undefined : -1).map((p, i) => [...p, ...pts[(i + 1) % pts.length]] as Seg)
const ring = (x: number, y: number, rad: number, k = 28): Seg[] =>
  poly(Array.from({ length: k }, (_, i) => [x + rad * Math.cos((i / k) * TAU), y + rad * Math.sin((i / k) * TAU)]))
const box = (x: number, y: number, w: number, h: number): Seg[] => {
  const [a, b, c] = [w / 2, h / 2, 0.07]
  return poly([
    [x - a + c, y - b], [x + a - c, y - b], [x + a, y - b + c], [x + a, y + b - c],
    [x + a - c, y + b], [x - a + c, y + b], [x - a, y + b - c], [x - a, y - b + c],
  ])
}
const arrow = (x: number, y: number): Seg[] => [[x - 0.12, y + 0.09, x, y], [x - 0.12, y - 0.09, x, y]]

/** Optima: a BPMN flow with a start, a gateway, two branches and an end */
function process(n: number, put: Put) {
  const segs: Seg[] = [
    ...ring(-2.05, 0, 0.22),
    [-1.83, 0, -1.5, 0], ...arrow(-1.5, 0),
    ...box(-1.05, 0, 0.9, 0.6),
    [-0.6, 0, -0.28, 0], ...arrow(-0.28, 0),
    ...poly([[-0.28, 0], [0.04, 0.32], [0.36, 0], [0.04, -0.32]]),
    [0.04, 0.32, 0.04, 0.85], [0.04, 0.85, 0.45, 0.85], ...arrow(0.45, 0.85),
    [0.04, -0.32, 0.04, -0.85], [0.04, -0.85, 0.45, -0.85], ...arrow(0.45, -0.85),
    ...box(0.95, 0.85, 1, 0.6), ...box(0.95, -0.85, 1, 0.6),
    [1.45, 0.85, 1.95, 0.85], [1.95, 0.85, 1.95, 0.25],
    [1.45, -0.85, 1.95, -0.85], [1.95, -0.85, 1.95, -0.25],
    ...ring(1.95, 0, 0.25), ...ring(1.95, 0, 0.17),
  ]
  alongSegments(n, put, segs, 0.035, [-0.16, 0, 0.16], 44)
}

/** Port data mart: a snowflake schema, drawn as a snowflake */
function snowflake(n: number, put: Put) {
  const segs: Seg[] = []
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * TAU + Math.PI / 6
    const at = (rad: number, off = 0): [number, number] => [
      rad * Math.cos(a) - off * Math.sin(a),
      rad * Math.sin(a) + off * Math.cos(a),
    ]
    segs.push([...at(0.3), ...at(1.62)] as Seg)
    for (const [rad, len] of [[0.62, 0.3], [0.95, 0.5], [1.27, 0.32]])
      for (const s of [-1, 1]) segs.push([...at(rad), ...at(rad + len * 0.62, s * len * 0.78)] as Seg)
    const [nx, ny] = at(1.76)
    segs.push(...ring(nx, ny, 0.13, 6))
    segs.push([...at(0.3), 0.3 * Math.cos(a + TAU / 6), 0.3 * Math.sin(a + TAU / 6)] as Seg)
  }
  alongSegments(n, put, segs, 0.045, [-0.07, 0.07], 55)
}

/** DermoScan: an irregular lesion under a lens */
function lesion(n: number, put: Put) {
  const r = rng(66)
  const edge = (p: number) => 0.86 + 0.13 * Math.sin(3 * p + 1) + 0.08 * Math.sin(5 * p) + 0.04 * Math.sin(9 * p + 2)
  for (let i = 0; i < n; i++) {
    const k = i / n
    const p = r() * TAU
    if (k < 0.26) {
      const t = r() * TAU
      const rad = 1.62 + 0.075 * Math.cos(t)
      put(i, [rad * Math.cos(p), rad * Math.sin(p), 0.075 * Math.sin(t)], [-Math.sin(p), Math.cos(p), 0], 1.1)
    } else if (k < 0.84) {
      // Contour lines, so the relief can be read
      const q = Math.round(Math.sqrt(r()) * 13) / 13
      const rad = q * edge(p)
      const z = 0.55 * Math.pow(1 - q * q, 0.8) + 0.05 * Math.sin(7 * p + q * 9)
      const e = (edge(p + 0.01) - edge(p - 0.01)) / 0.02 / edge(p)
      put(i, [rad * Math.cos(p), rad * Math.sin(p), z], [-Math.sin(p) + e * Math.cos(p), Math.cos(p) + e * Math.sin(p), 0])
    } else {
      const rad = 1.02 + r() * 0.5
      put(i, [rad * Math.cos(p), rad * Math.sin(p), -0.05], [Math.cos(p), Math.sin(p), 0.3], 0.5)
    }
  }
}

/** Contact: an at sign, sampled from the page's own typeface */
function atSign(n: number, put: Put) {
  const r = rng(77)
  const S = 220
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = S
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  const inside: [number, number][] = []
  let ink = new Uint8ClampedArray(S * S * 4)
  if (ctx) {
    ctx.font = `500 ${S * 0.86}px "Archivo Variable", sans-serif`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'alphabetic'
    const m = ctx.measureText('@')
    ctx.fillText('@', S / 2, S / 2 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2)
    ink = ctx.getImageData(0, 0, S, S).data
    for (let y = 3; y < S - 3; y++) for (let x = 3; x < S - 3; x++) if (ink[(y * S + x) * 4 + 3] > 128) inside.push([x, y])
  }
  const alpha = (x: number, y: number) => ink[(y * S + x) * 4 + 3]
  for (let i = 0; i < n; i++) {
    const [x, y] = inside.length ? inside[Math.floor(r() * inside.length)] : [S / 2, S / 2]
    let gx = 0
    let gy = 0
    for (const o of [1, 2, 3]) {
      gx += alpha(x + o, y) - alpha(x - o, y)
      gy += alpha(x, y + o) - alpha(x, y - o)
    }
    const flat = gx === 0 && gy === 0
    const dx = x / S - 0.5
    const dy = 0.5 - y / S
    put(
      i,
      [(dx + (r() - 0.5) / S) * 4, (dy + (r() - 0.5) / S) * 4, (r() - 0.5) * 0.36],
      flat ? [-dy, dx, 0] : [gy, gx, 0],
      0.85,
    )
  }
}

/** Two float textures, one block of rows per shape */
export function buildShapes(width: number, rows: number) {
  const n = width * rows
  const pos = new Float32Array(n * SHAPE_COUNT * 4)
  const dir = new Float32Array(n * SHAPE_COUNT * 4)
  const makers: Record<number, (n: number, put: Put) => void> = {
    [DRIFT]: drift, [BOWL]: bowl, [PINS]: pins, [PROCESS]: process, [SNOWFLAKE]: snowflake, [LESION]: lesion, [AT]: atSign,
  }
  for (const [id, make] of Object.entries(makers)) {
    // Shuffled slots: neighbours in one form end up far apart in the next
    const slot = Array.from({ length: n }, (_, i) => i)
    const r = rng(900 + Number(id))
    for (let i = n - 1; i > 0; i--) {
      const j = Math.floor(r() * (i + 1))
      ;[slot[i], slot[j]] = [slot[j], slot[i]]
    }
    make(n, (i, p, d, size = 1) => {
      const o = (Number(id) * n + slot[i]) * 4
      const l = Math.hypot(...d) || 1
      pos.set([...p, size], o)
      dir.set([d[0] / l, d[1] / l, d[2] / l, 0], o)
    })
  }
  return { pos, dir }
}
