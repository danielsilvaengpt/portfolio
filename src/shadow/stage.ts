import { FLOATS, MAX_SHARDS, hangShards } from './geometry'
import { layoutFor, type Layout, type Scene, type Vec3 } from './scenes'
import * as GLSL from './shaders'

export interface Frame {
  /** Going from scene `a` to scene `b`, `mix` of the way */
  a: number
  b: number
  mix: number
  time: number
  /** Added to the position of the light */
  light: [number, number]
  /** Where the viewer stands, -1 to 1 */
  eye: [number, number]
  power: number
}

export interface Stage {
  draw(frame: Frame): void
  resize(width: number, height: number, density: number): void
  setLang(lang: 'pt' | 'en'): void
  destroy(): void
}

type Target = { tex: WebGLTexture; fbo: WebGLFramebuffer; w: number; h: number }
type Uniforms = Record<string, number | readonly number[] | WebGLTexture>
type Program = { program: WebGLProgram; at: Map<string, { loc: WebGLUniformLocation; type: number }> }

const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const lerp3 = (a: Vec3, b: Vec3, t: number): Vec3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]
const smooth = (t: number) => t * t * (3 - 2 * t)

/** Returns null where WebGL 2 is not available */
export function createStage(canvas: HTMLCanvasElement, lang: 'pt' | 'en', modest: boolean): Stage | null {
  const context = canvas.getContext('webgl2', { antialias: false, alpha: false, depth: false, powerPreference: 'high-performance' })
  if (!context) return null
  const gl = context
  gl.getExtension('OES_texture_float_linear')

  // Programs. They are all sent off before any is waited for, so the browser can compile them side by side.
  const compile = (type: number, source: string) => {
    const shader = gl.createShader(type)!
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    return shader
  }
  const build = (vert: string, frag: string) => {
    const program = gl.createProgram()!
    const shaders = [compile(gl.VERTEX_SHADER, vert), compile(gl.FRAGMENT_SHADER, frag)]
    shaders.forEach((s) => gl.attachShader(program, s))
    gl.linkProgram(program)
    return { program, shaders }
  }
  const sources = {
    bake: [GLSL.QUAD, GLSL.BAKE],
    cast: [GLSL.CAST_VERT, GLSL.CAST_FRAG],
    soften: [GLSL.QUAD, GLSL.SOFTEN],
    wall: [GLSL.QUAD, GLSL.WALL],
    shard: [GLSL.SHARD_VERT, GLSL.SHARD_FRAG],
    haze: [GLSL.QUAD, GLSL.HAZE],
    blur: [GLSL.QUAD, GLSL.BLUR],
    finish: [GLSL.QUAD, GLSL.FINISH],
  } as const
  type Name = keyof typeof sources
  const pending = Object.entries(sources).map(([name, [v, f]]) => [name, build(v, f)] as const)
  const programs = {} as Record<Name, Program>
  for (const [name, { program, shaders }] of pending) {
    if (!gl.getProgramParameter(program, gl.LINK_STATUS) && !gl.isContextLost()) {
      throw new Error(`${name}: ${shaders.map((s) => gl.getShaderInfoLog(s)).join('') || gl.getProgramInfoLog(program)}`)
    }
    shaders.forEach((s) => gl.deleteShader(s))
    const at: Program['at'] = new Map()
    const n = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS) ?? 0
    for (let i = 0; i < n; i++) {
      const info = gl.getActiveUniform(program, i)!
      at.set(info.name, { loc: gl.getUniformLocation(program, info.name)!, type: info.type })
    }
    programs[name as Name] = { program, at }
  }

  const bind = (name: Name, ...sets: Uniforms[]) => {
    const { program, at } = programs[name]
    gl.useProgram(program)
    let unit = 0
    for (const set of sets) {
      for (const key in set) {
        const u = at.get(key)
        if (!u) continue
        const value = set[key]
        if (u.type === gl.SAMPLER_2D) {
          gl.activeTexture(gl.TEXTURE0 + unit)
          gl.bindTexture(gl.TEXTURE_2D, value as WebGLTexture)
          gl.uniform1i(u.loc, unit++)
        } else if (u.type === gl.INT) gl.uniform1i(u.loc, value as number)
        else if (u.type === gl.FLOAT) gl.uniform1f(u.loc, value as number)
        else if (u.type === gl.FLOAT_VEC2) gl.uniform2fv(u.loc, value as number[])
        else if (u.type === gl.FLOAT_VEC3) gl.uniform3fv(u.loc, value as number[])
        else gl.uniform4fv(u.loc, value as number[])
      }
    }
  }

  // Textures
  const texture = (format: number, w: number, h: number, filter: number = gl.LINEAR, wrap: number = gl.CLAMP_TO_EDGE) => {
    const tex = gl.createTexture()!
    gl.bindTexture(gl.TEXTURE_2D, tex)
    gl.texStorage2D(gl.TEXTURE_2D, wrap === gl.MIRRORED_REPEAT ? Math.floor(Math.log2(Math.max(w, h))) + 1 : 1, format, w, h)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, wrap === gl.MIRRORED_REPEAT ? gl.LINEAR_MIPMAP_LINEAR : filter)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap)
    return tex
  }
  const target = (format: number, w: number, h: number, wrap?: number): Target => {
    const tex = texture(format, w, h, gl.LINEAR, wrap)
    const fbo = gl.createFramebuffer()!
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo)
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0)
    return { tex, fbo, w, h }
  }
  const drop = (t?: Target) => { if (t) { gl.deleteTexture(t.tex); gl.deleteFramebuffer(t.fbo) } }
  const into = (t: { fbo: WebGLFramebuffer | null; w: number; h: number }) => {
    gl.bindFramebuffer(gl.FRAMEBUFFER, t.fbo)
    gl.viewport(0, 0, t.w, t.h)
  }

  const empty = gl.createVertexArray()
  const quad = () => { gl.bindVertexArray(empty); gl.drawArrays(gl.TRIANGLES, 0, 3) }
  const vao = gl.createVertexArray()
  const vbo = gl.createBuffer()
  gl.bindVertexArray(vao)
  gl.bindBuffer(gl.ARRAY_BUFFER, vbo)
  ;[3, 3, 2].reduce((at, size, i) => {
    gl.enableVertexAttribArray(i)
    gl.vertexAttribPointer(i, size, gl.FLOAT, false, FLOATS * 4, at * 4)
    return at + size
  }, 0)

  let layout: Layout
  let ranges: { first: number; size: number; count: number }[] = []
  let centres: WebGLTexture | null = null
  let bake: Target | undefined
  let bakeSize: [number, number] = [16, 8]
  let W = 1
  let H = 1
  let language = lang

  function hang() {
    const parts = layout.scenes.map(hangShards)
    const all = new Float32Array(parts.reduce((n, p) => n + p.vertices.length, 0))
    const rows = new Float32Array(MAX_SHARDS * 4 * parts.length)
    let at = 0
    ranges = parts.map((p, i) => {
      all.set(p.vertices, at)
      rows.set(p.centres, i * MAX_SHARDS * 4)
      const first = at / FLOATS
      at += p.vertices.length
      return { first, size: p.vertices.length / FLOATS, count: p.count }
    })
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo)
    gl.bufferData(gl.ARRAY_BUFFER, all, gl.STATIC_DRAW)
    gl.deleteTexture(centres)
    centres = texture(gl.RGBA32F, MAX_SHARDS, parts.length, gl.NEAREST)
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, MAX_SHARDS, parts.length, gl.RGBA, gl.FLOAT, rows)
  }

  // Everything that depends on the size of the screen
  let half: [number, number] = [1, 1]
  let base = 0
  let rect: number[] = []
  let main: Target | undefined
  let multi: { fbo: WebGLFramebuffer; colour: WebGLRenderbuffer; depth: WebGLRenderbuffer } | undefined
  let masks: Target[] = []
  let soft: Target | undefined
  let small: Target[] = []
  let shadow: Target | undefined

  function free() {
    ;[main, soft, shadow, ...masks, ...small].forEach(drop)
    if (multi) {
      gl.deleteFramebuffer(multi.fbo)
      gl.deleteRenderbuffer(multi.colour)
      gl.deleteRenderbuffer(multi.depth)
    }
  }

  function resize(width: number, height: number, density: number) {
    W = Math.max(2, Math.round(width * density))
    H = Math.max(2, Math.round(height * density))
    canvas.width = W
    canvas.height = H
    const aspect = width / height
    const next = layoutFor(aspect, language)
    const changed = !layout || next.width !== layout.width
    layout = next
    if (changed) {
      hang()
      drop(bake)
      const phone = layout.width < 6
      bakeSize = phone ? [8, 8] : [16, 8]
      bake = target(gl.RGBA8, phone && modest ? 1024 : 2048, phone && !modest ? 2048 : 1024, gl.MIRRORED_REPEAT)
      into(bake)
      bind('bake', { uSize: bakeSize })
      quad()
      gl.bindTexture(gl.TEXTURE_2D, bake.tex)
      gl.generateMipmap(gl.TEXTURE_2D)
    }

    const across = Math.max(layout.width, layout.height * aspect)
    half = [across / 2, across / aspect / 2]
    base = 1 - 2 * layout.base
    const top = (1 - base) * half[1]
    rect = [-half[0] * 1.2, -top * 0.15, across * 1.2, top * 1.35]

    free()
    main = target(gl.RGB10_A2, W, H)
    const samples = Math.min(4, gl.getParameter(gl.MAX_SAMPLES) as number)
    multi = { fbo: gl.createFramebuffer()!, colour: gl.createRenderbuffer()!, depth: gl.createRenderbuffer()! }
    gl.bindFramebuffer(gl.FRAMEBUFFER, multi.fbo)
    gl.bindRenderbuffer(gl.RENDERBUFFER, multi.colour)
    gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, gl.RGB10_A2, W, H)
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, multi.colour)
    gl.bindRenderbuffer(gl.RENDERBUFFER, multi.depth)
    gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, gl.DEPTH_COMPONENT24, W, H)
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, multi.depth)

    const area = modest ? 600_000 : 1_400_000
    const mw = Math.round(Math.sqrt((area * rect[2]) / rect[3]))
    const mh = Math.round(area / mw)
    masks = Array.from({ length: modest ? 2 : 3 }, () => target(gl.RGBA8, mw, mh))
    soft = target(gl.R8, mw, mh)
    const depth = texture(gl.DEPTH_COMPONENT24, mw, mh, gl.NEAREST)
    const fbo = gl.createFramebuffer()!
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo)
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, depth, 0)
    gl.drawBuffers([gl.NONE])
    shadow = { tex: depth, fbo, w: mw, h: mh }
    small = Array.from({ length: 5 }, () => target(gl.RGB10_A2, Math.max(1, W >> 2), Math.max(1, H >> 2)))
  }

  function draw(f: Frame) {
    if (!main || !multi || !soft || !shadow || !bake || !centres || gl.isContextLost()) return
    const a: Scene = layout.scenes[f.a]
    const b: Scene = layout.scenes[f.b]
    const e = smooth(f.mix)
    const from = a.light ?? a.key
    const to = b.light ?? b.key
    const light = lerp3(from, to, e)
    // Between two sides of the room the lamp goes over the top, out of sight
    light[1] += Math.sin(Math.PI * e) * Math.min(3, Math.abs(to[0] - from[0]) * 0.22)
    light[0] += f.light[0]
    light[1] = Math.max(0.6, light[1] + f.light[1])
    const lamp = {
      uLight: light,
      uAim: lerp3(a.aim ?? a.at, b.aim ?? b.at, e),
      uWarm: lerp3(a.warm, b.warm, e),
      uPower: lerp(a.power, b.power, e) * f.power,
      uCone: lerp(a.cone, b.cone, e),
      uRect: rect,
    }
    const wide = layout.width > 6
    const eye: Vec3 = [
      layout.camera[0] + f.eye[0] * (wide ? 0.7 : 0.25),
      layout.camera[1] + f.eye[1] * (wide ? 0.3 : 0.15),
      layout.camera[2],
    ]
    const view = { uCam: eye, uHalf: half, uBase: base }
    const moving = f.mix > 0 && f.mix < 1 && f.a !== f.b
    const sets = (moving ? [[f.a, f.b, 0], [f.b, f.a, 1]] : [[f.mix < 1 ? f.a : f.b, 0, 0]]).map(([own, other, side]) => ({
      range: ranges[own],
      uniforms: {
        uCentres: centres!, uRow: own, uOther: other, uCount: [ranges[own].count, ranges[other].count],
        uMix: moving ? f.mix : 0, uSide: side, uTime: f.time, uSpread: wide ? 1 : 0.4, uKey: layout.scenes[own].key,
      },
    }))
    const shards = (name: Name, ...extra: Uniforms[]) => {
      for (const { range, uniforms } of sets) {
        bind(name, uniforms, ...extra)
        gl.bindVertexArray(vao)
        gl.drawArrays(gl.TRIANGLES, range.first, range.size)
      }
    }

    // How far the light gets
    gl.disable(gl.BLEND)
    gl.enable(gl.DEPTH_TEST)
    into(shadow)
    gl.clear(gl.DEPTH_BUFFER_BIT)
    shards('cast', { uFrom: light, uRect: rect })
    gl.disable(gl.DEPTH_TEST)

    // The lamp has a size, so its shadow has a soft edge: one colour channel for each point of the lamp
    const n = masks.length * 4
    const ax = lerp3([0, 0, 0], [lamp.uAim[0] - light[0], lamp.uAim[1] - light[1], lamp.uAim[2] - light[2]], 1)
    const len = Math.hypot(...ax)
    const flat = Math.hypot(ax[0], ax[2]) || 1
    const sx: Vec3 = [-ax[2] / flat, 0, ax[0] / flat]
    const sy: Vec3 = [-(ax[1] * ax[0]) / flat / len, flat / len, -(ax[1] * ax[2]) / flat / len]
    masks.forEach((mask, m) => {
      into(mask)
      gl.clear(gl.COLOR_BUFFER_BIT)
      for (let c = 0; c < 4; c++) {
        const i = m * 4 + c
        const r = Math.sqrt((i + 0.5) / n) * 0.034
        const [u, v] = [Math.cos(i * 2.39996) * r, Math.sin(i * 2.39996) * r]
        gl.colorMask(c === 0, c === 1, c === 2, c === 3)
        shards('cast', { uRect: rect, uFrom: [light[0] + sx[0] * u + sy[0] * v, light[1] + sy[1] * v, light[2] + sx[2] * u + sy[2] * v] })
      }
      gl.colorMask(true, true, true, true)
    })
    into(soft)
    bind('soften', { uA: masks[0].tex, uB: masks[1].tex, uC: masks[masks.length - 1].tex, uPx: [1 / soft.w, 1 / soft.h], uSets: masks.length })
    quad()

    // The room
    into({ fbo: multi.fbo, w: W, h: H })
    gl.clear(gl.DEPTH_BUFFER_BIT)
    bind('wall', lamp, view, { uMask: soft.tex, uBake: bake.tex, uSize: bakeSize })
    quad()
    gl.enable(gl.DEPTH_TEST)
    shards('shard', lamp, view, { uDepth: shadow.tex, uDepthPx: [1 / shadow.w, 1 / shadow.h] })
    gl.disable(gl.DEPTH_TEST)
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, multi.fbo)
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, main.fbo)
    gl.blitFramebuffer(0, 0, W, H, 0, 0, W, H, gl.COLOR_BUFFER_BIT, gl.NEAREST)
    gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER, [gl.COLOR_ATTACHMENT0, gl.DEPTH_ATTACHMENT])

    // Haze, and blurred copies for the floor and the glow
    const [haze, p, q, r, s] = small
    into(haze)
    bind('haze', lamp, view, { uDepth: shadow.tex, uTime: f.time, uSteps: modest ? 14 : 26 })
    quad()
    const px: [number, number] = [1 / p.w, 1 / p.h]
    const blur = (src: Target, dst: Target, x: number, y: number, cut = 0) => {
      into(dst)
      bind('blur', { uTex: src.tex, uStep: [x * px[0], y * px[1]], uCut: cut })
      quad()
    }
    blur(main, p, 1, 0)
    blur(p, q, 0, 1.4)
    blur(main, r, 1.6, 0, 0.55)
    blur(r, s, 0, 1.6)

    into({ fbo: null, w: W, h: H })
    bind('finish', lamp, view, { uTex: main.tex, uSoft: q.tex, uBloom: s.tex, uHaze: haze.tex, uHazePx: px, uGrain: (f.time * 13) % 7 })
    quad()
  }

  return {
    draw,
    resize,
    setLang(next) {
      language = next
      if (!layout) return
      layout = layoutFor(W / H, next)
      hang()
    },
    destroy() {
      free()
      drop(bake)
      gl.deleteTexture(centres)
      gl.deleteBuffer(vbo)
      gl.deleteVertexArray(vao)
      gl.deleteVertexArray(empty)
      Object.values(programs).forEach((x) => gl.deleteProgram(x.program))
    },
  }
}
