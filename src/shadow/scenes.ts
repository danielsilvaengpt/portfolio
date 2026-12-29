// Where the light, the shards and their shadow are in every scene, for wide and for tall screens.

export type Vec3 = [number, number, number]
export type Shape = 'name' | 'mise' | 'ship' | 'lens' | 'pins' | 'flow' | 'ola' | 'hello'

export interface Scene {
  shape: Shape
  /** Centre of the shadow on the wall, and its size */
  at: Vec3
  scale: number
  /** The one place from which the shards add up to the picture */
  key: Vec3
  /** How near the wall the shards hang: 0 is the light, 1 is the wall */
  depth: [number, number]
  /** Where the light stands, when it is not at `key` */
  light?: Vec3
  aim?: Vec3
  cone: number
  power: number
  warm: Vec3
}

export interface Layout {
  /** World units across the screen at the wall, least height, and where the wall meets the floor (0 top, 1 bottom) */
  width: number
  height: number
  base: number
  camera: Vec3
  scenes: Scene[]
}

const WARM: Vec3 = [1, 0.8, 0.58]
const wide = (shape: Shape, at: Vec3, scale: number, key: Vec3, more: Partial<Scene> = {}): Scene => ({
  shape, at, scale, key, depth: [0.37, 0.525], cone: 0.285, power: 1, warm: WARM, ...more,
})
const tall = (shape: Shape, scale: number, x: number, more: Partial<Scene> = {}): Scene => ({
  shape, at: [0, 2.28, 0], scale, key: [x, 6.35, 7.4], depth: [0.58, 0.72], cone: 0.22, power: 1, warm: WARM, ...more,
})

export function layoutFor(aspect: number, lang: 'pt' | 'en'): Layout {
  const bye: Shape = lang === 'pt' ? 'ola' : 'hello'
  if (aspect > 1.12) {
    return {
      width: 12.95, height: 7.28, base: 0.735, camera: [0, 2.05, 12.3],
      scenes: [
        wide('name', [1.9, 2.72, 0], 1, [-7.6, 3.3, 7.2]),
        wide('mise', [1.6, 2.62, 0], 1.08, [-6.8, 3.7, 7.2], { warm: [1, 0.77, 0.52] }),
        wide('ship', [-1.3, 2.62, 0], 1.15, [7.6, 3.5, 7.4], { warm: [1, 0.82, 0.62] }),
        wide('lens', [1.5, 2.6, 0], 1, [-6.9, 3.3, 7.4]),
        wide('pins', [-1.2, 2.5, 0], 1.1, [7.2, 3.9, 7.2], { warm: [1, 0.82, 0.62] }),
        wide('flow', [1.6, 2.62, 0], 1.08, [-7.2, 3.7, 7.2]),
        wide('name', [6.2, 1.9, 0], 0.7, [8.6, 6.8, 7.4], { light: [8.2, 7, 6.4], aim: [6.1, 2.9, 0], cone: 0.42, power: 0.42 }),
        wide('name', [6.2, 1.5, 0], 0.6, [8.6, 5.9, 7.4], { light: [8.4, 6.2, 6.4], aim: [6.1, 2.6, 0], cone: 0.42, power: 0.42 }),
        wide(bye, [2.1, 2.62, 0], 0.86, [-7.6, 3.4, 7.4], { warm: [1, 0.78, 0.54] }),
      ],
    }
  }
  const away: Partial<Scene> = { at: [3.6, 3.4, 0], light: [2.6, 8.4, 5.4], aim: [1.9, 4.5, 0], cone: 0.24, power: 0.3 }
  return {
    width: 3.3, height: 6.8, base: 0.78, camera: [0, 2.05, 11.5],
    scenes: [
      tall('name', 0.5, -1.4),
      tall('mise', 0.72, 1.4, { warm: [1, 0.77, 0.52] }),
      tall('ship', 0.52, -1.4),
      tall('lens', 0.78, 1.4),
      tall('pins', 0.54, -1.4),
      tall('flow', 0.51, 1.4),
      tall('name', 0.4, 2.4, away),
      tall('name', 0.4, 2.4, away),
      tall(bye, 0.4, -1.4, { warm: [1, 0.78, 0.54] }),
    ],
  }
}
