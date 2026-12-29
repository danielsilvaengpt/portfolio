import { Board, Lines } from './parts'

// The same calculation as the program: staggered rows of pins, and each takes the height
// of the closest point of the surface
const U = 30
const V = 15
const surface = (u: number, v: number) => {
  const hill = (a: number, b: number, w: number, h: number) => h * Math.exp(-((u - a) ** 2 + (v - b) ** 2 * 1.5) / w)
  return 26 + hill(9, 6, 26, 150) + hill(21, 9, 34, 112) + hill(15, 1, 14, 40) - hill(15, 9, 9, 18)
}
const place = (u: number, v: number, z = 0): [number, number] => [92 + u * 32 + v * 9.5, 236 + v * 25 + (U - u) * 1.6 - z]
const MODEL = 0.5
const points = Array.from({ length: V }, (_, v) =>
  Array.from({ length: U }, (_, i) => {
    const u = i + (v % 2 ? 0.5 : 0)
    return { u, v, z: surface(Math.round(u / MODEL) * MODEL, Math.round(v / MODEL) * MODEL) }
  })).flat()
const f = (n: number) => n.toFixed(1)
const mix = (t: number) => {
  const a = [205, 216, 246], b = [16, 52, 160]
  return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(' ')})`
}

export function PinsFront() {
  return (
    <Board role="img" aria-hidden={undefined} aria-label="Superfície formada por pinos / Surface formed by pins">
      <defs>
        <linearGradient id="pin-shade">
          <stop offset="0" stopColor="#fff" stopOpacity="0.5" />
          <stop offset="0.35" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#071340" stopOpacity="0.5" />
        </linearGradient>
      </defs>
      <rect width="1200" height="684" fill="#eef1f9" />
      {points.map(({ u, v, z }) => {
        const [x, y] = place(u, v)
        const t = Math.min(1, Math.max(0, (z - 20) / 150))
        const body = `M${f(x - 12)} ${f(y - z)}V${f(y + 34)}a12 5 0 0 0 24 0V${f(y - z)}z`
        return (
          <g key={`${u}-${v}`}>
            <path d={body} fill={mix(t)} />
            <path d={body} fill="url(#pin-shade)" />
            <ellipse cx={f(x)} cy={f(y - z)} rx="12" ry="5.4" fill={mix(t * 0.72)} stroke="#fff" strokeOpacity="0.55" strokeWidth="0.8" />
          </g>
        )
      })}
    </Board>
  )
}

const rows = Array.from({ length: V }, (_, v) => 'M' + Array.from({ length: U * 2 }, (_, i) => place(i / 2, v, surface(i / 2, v)).map(f).join(' ')).join('L')).join('')
const cols = Array.from({ length: U }, (_, u) => 'M' + Array.from({ length: V * 2 - 1 }, (_, i) => place(u, i / 2, surface(u, i / 2)).map(f).join(' ')).join('L')).join('')
const stems = points.map(({ u, v, z }) => { const [x, y] = place(u, v); return `M${f(x)} ${f(y)}V${f(y - z)}` }).join('')
const picked = points.find((p) => p.v === 6 && p.u === 9)!

export function PinsBehind({ pt }: { pt: boolean }) {
  const [px, py] = place(picked.u, picked.v)
  return (
    <Board>
      <path d={stems} className="l faint2" />
      <path d={rows + cols} className="l" />
      {points.map(({ u, v, z }) => { const [x, y] = place(u, v, z); return <circle key={`${u}-${v}`} cx={f(x)} cy={f(y)} r="2.6" className="solid" /> })}
      <path d={`M${px} ${py}V${py - picked.z}V70H470`} className="l2" />
      <circle cx={px} cy={py - picked.z} r="8" className="solid" />
      <text x="484" y="62" className="h">{pt ? 'Altura de cada pino' : 'Height of each pin'}</text>
      <Lines x={484} y={94} lines={pt ? ['É a do ponto da superfície mais próximo:', 'd = √((x − xₘ)² + (y − yₘ)²)'] : ['Taken from the closest surface point:', 'd = √((x − xₘ)² + (y − yₘ)²)']} />
      <rect x="230" y="637" width="560" height="38" fill="var(--page)" />
      <text x="244" y="663">{pt ? `${points.length} pinos, com as filas desencontradas` : `${points.length} pins, in staggered rows`}</text>
    </Board>
  )
}
