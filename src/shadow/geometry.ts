import data from './pieces.json'
import type { Scene, Shape, Vec3 } from './scenes'

/** One shard: outline points (thousandths), where each ring ends, and its triangles */
type Piece = [number[], number[], number[]]
const PIECES = data as unknown as Record<Shape, Piece[]>

export const FLOATS = 8 // position, normal, shard number, seed
export const MAX_SHARDS = 256

const sub = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const along = (a: Vec3, d: Vec3, t: number): Vec3 => [a[0] + d[0] * t, a[1] + d[1] * t, a[2] + d[2] * t]
const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const unit = (a: Vec3): Vec3 => along([0, 0, 0], a, 1 / (Math.hypot(...a) || 1))
const cross = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]

function random(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/**
 * Hangs every piece of the silhouette somewhere on the line between the light and its place on the wall,
 * tilted at random. From the light they still cover exactly the silhouette; from anywhere else they do not.
 */
export function hangShards({ shape, at, scale, key, depth }: Scene) {
  const next = random(3)
  const out: number[] = []
  const centres = new Float32Array(MAX_SHARDS * 4)

  PIECES[shape].forEach(([flat, rings, tris], id) => {
    const wall: Vec3[] = []
    for (let i = 0; i < flat.length; i += 2) wall.push([at[0] + (flat[i] / 1000) * scale, at[1] + (flat[i + 1] / 1000) * scale, 0])
    const mean = along([0, 0, 0], wall.reduce<Vec3>((a, b) => along(a, b, 1), [0, 0, 0]), 1 / wall.length)
    const ray = sub(mean, key)
    const centre = along(key, ray, depth[0] + (depth[1] - depth[0]) * next())
    const n = unit(along(unit(ray), [next() - 0.5, next() - 0.5, next() - 0.5], 1.1))
    const reach = dot(sub(centre, key), n)
    const thick = 1 + 0.012 * (0.6 + next() * 1.6)
    const seed = next()

    const front = wall.map((w) => { const d = sub(w, key); return sub(along(key, d, reach / dot(d, n)), centre) })
    const back = wall.map((w) => { const d = sub(w, key); return sub(along(key, d, (thick * reach) / dot(d, n)), centre) })
    const face = (a: Vec3, b: Vec3, c: Vec3) => {
      const m = unit(cross(sub(b, a), sub(c, a)))
      for (const v of [a, b, c]) out.push(...v, ...m, id, seed)
    }
    for (let i = 0; i < tris.length; i += 3) {
      const [a, b, c] = [tris[i], tris[i + 1], tris[i + 2]]
      face(front[a], front[b], front[c])
      face(back[a], back[c], back[b])
    }
    let start = 0
    for (const end of rings) {
      for (let i = start; i < end; i++) {
        const j = i + 1 < end ? i + 1 : start
        face(front[i], back[i], front[j])
        face(front[j], back[i], back[j])
      }
      start = end
    }
    centres.set(centre, id * 4)
  })
  return { vertices: new Float32Array(out), centres, count: PIECES[shape].length }
}
