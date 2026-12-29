import {
  Color, DataTexture, FloatType, GLSL3, InstancedBufferAttribute, InstancedBufferGeometry,
  Matrix3, Matrix4, Euler, Mesh, NearestFilter, OctahedronGeometry, PerspectiveCamera, RGBAFormat,
  Scene, ShaderMaterial, Vector3, WebGLRenderer,
} from 'three'
import { buildShapes, AT, BOWL, DRIFT, FIELD, LESION, PINS, PROCESS, SHAPE_COUNT, SNOWFLAKE } from './shapes'
import { fragment, vertex } from './shaders'

interface Look {
  shape: number
  /** Offset as a fraction of half the visible area: wide screens, then narrow ones */
  wide: [number, number]
  tall: [number, number]
  scale: number
  light: number
  pitch: number
  yaw: number
  roll: number
}
const look = (shape: number, over: Partial<Look> = {}): Look => ({
  shape, wide: [0.45, -0.06], tall: [0, 0.42], scale: 1, light: 1, pitch: 0, yaw: 0, roll: 0, ...over,
})

/** One per element marked data-stage; the attribute names the look */
const LOOKS: Record<string, Look> = {
  hero: look(FIELD, { wide: [0.3, 0.14], tall: [0.1, 0.3], scale: 1.05, pitch: 0.35, roll: -0.42 }),
  quiet: look(DRIFT, { wide: [0, 0], tall: [0, 0], light: 0.12 }),
  'mise-recipe-agents': look(BOWL, { pitch: 0.38, wide: [0.45, -0.1], tall: [0, 0.36] }),
  'cnc-controller': look(PINS, { pitch: 0.66, yaw: 0.6, scale: 1 }),
  'bpm-optima': look(PROCESS, { yaw: -0.42, pitch: 0.12, scale: 0.86 }),
  'bi-porto': look(SNOWFLAKE, { yaw: 0.25, pitch: 0.1, scale: 0.9 }),
  dermoscan: look(LESION, { yaw: -0.45, pitch: -0.22, scale: 1.02 }),
  contact: look(AT, { scale: 0.95, yaw: -0.2 }),
}

const CAMERA = 9
const mix = (a: number, b: number, t: number) => a + (b - a) * t
const clamp = (x: number) => Math.min(1, Math.max(0, x))

export interface Engine {
  setPaused: (paused: boolean) => void
  dispose: () => void
}

export function createFilings(canvas: HTMLCanvasElement, still: boolean): Engine {
  const renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
  renderer.setClearColor(new Color('#0b0b0c'), 1)
  const small = Math.min(window.innerWidth, window.innerHeight) < 600
  const width = 128
  const rows = small ? 72 : 144
  const count = width * rows

  const { pos, dir } = buildShapes(width, rows)
  const texture = (data: Float32Array) => {
    const tex = new DataTexture(data as Float32Array<ArrayBuffer>, width, rows * SHAPE_COUNT, RGBAFormat, FloatType)
    tex.minFilter = tex.magFilter = NearestFilter
    tex.needsUpdate = true
    return tex
  }
  const texPos = texture(pos)
  const texDir = texture(dir)

  const needle = new OctahedronGeometry(0.5, 0)
  const geometry = new InstancedBufferGeometry()
  geometry.setAttribute('position', needle.getAttribute('position'))
  geometry.setAttribute('normal', needle.getAttribute('normal'))
  const seeds = new Float32Array(count * 4).map(() => Math.random())
  geometry.setAttribute('seed', new InstancedBufferAttribute(seeds, 4))
  geometry.instanceCount = count

  const uniforms = {
    uPos: { value: texPos }, uDir: { value: texDir },
    uWidth: { value: width }, uRows: { value: rows },
    uFrom: { value: 0 }, uTo: { value: 0 }, uMix: { value: 0 },
    uTime: { value: 0 }, uIntro: { value: still ? 1 : 0 },
    uLength: { value: small ? 0.19 : 0.155 }, uPull: { value: 0 }, uScale: { value: 1 },
    uPointer: { value: new Vector3(0, 0, 0.5) }, uOffset: { value: new Vector3() },
    uRot: { value: new Matrix3() }, uLight: { value: 1 }, uCamera: { value: CAMERA },
  }
  const material = new ShaderMaterial({
    vertexShader: vertex, fragmentShader: fragment, uniforms, glslVersion: GLSL3,
  })
  const mesh = new Mesh(geometry, material)
  mesh.frustumCulled = false
  const scene = new Scene()
  scene.add(mesh)
  const camera = new PerspectiveCamera(35, 1, 0.1, 40)
  camera.position.z = CAMERA

  // Page geometry, measured only when the layout changes
  let stages: { look: Look; top: number }[] = []
  let halfW = 1
  let halfH = 1
  let vh = 1
  const measure = () => {
    stages = [...document.querySelectorAll<HTMLElement>('[data-stage]')].map((el) => ({
      look: LOOKS[el.dataset.stage ?? ''] ?? LOOKS.quiet,
      top: el.getBoundingClientRect().top + window.scrollY,
    }))
  }
  let size = ''
  const resize = () => {
    measure()
    wake()
    const w = canvas.clientWidth
    vh = canvas.clientHeight
    // Resizing clears the canvas, so only do it when the canvas itself changed
    if (size === `${w}x${vh}`) return
    size = `${w}x${vh}`
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, small ? 2 : 1.75))
    renderer.setSize(w, vh, false)
    camera.aspect = w / vh
    camera.updateProjectionMatrix()
    halfH = CAMERA * Math.tan((camera.fov * Math.PI) / 360)
    halfW = halfH * camera.aspect
  }

  /** Position along the list of stages: whole while a section is read, fractional as it changes */
  const readStage = () => {
    const eye = window.scrollY + vh * 0.5
    let s = 0
    for (let i = 1; i < stages.length; i++) s += clamp((eye - stages[i].top) / (vh * 0.7) + 0.5)
    return s
  }

  let stage = -1
  let paused = still
  let frame = 0
  let last = 0
  let pull = 0
  const aim = { x: 0, y: 0, force: 0 }
  const seen = { x: 0, y: 0 }
  const euler = new Euler()
  const m4 = new Matrix4()

  // Slower machines: first fewer pixels, then fewer filings
  let slow = 0
  const adapt = (ms: number) => {
    if (ms > 250) return
    slow = Math.max(0, slow + (ms > 26 ? 1 : -1))
    if (slow < 40) return
    slow = 0
    if (renderer.getPixelRatio() > 1) renderer.setPixelRatio(1)
    else geometry.instanceCount = Math.max(count * 0.4, Math.floor(geometry.instanceCount * 0.75))
  }

  const draw = (now: number) => {
    frame = 0
    adapt(now - last)
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016)
    last = now
    const goal = readStage()
    if (stage < 0 || still) stage = goal
    // Frame-rate independent easing: the metal trails the scroll a little
    stage += (goal - stage) * (1 - Math.exp(-dt * 6))
    if (Math.abs(goal - stage) < 0.0005) stage = goal

    if (!paused) uniforms.uTime.value += dt
    uniforms.uIntro.value = Math.min(1, uniforms.uIntro.value + dt / 2.6)
    seen.x += (aim.x - seen.x) * (1 - Math.exp(-dt * 9))
    seen.y += (aim.y - seen.y) * (1 - Math.exp(-dt * 9))
    aim.force *= Math.exp(-dt * 0.9)
    pull += (aim.force - pull) * (1 - Math.exp(-dt * 7))

    if (stages.length) {
      const i = Math.min(Math.floor(stage), stages.length - 1)
      const a = stages[i].look
      const b = stages[Math.min(i + 1, stages.length - 1)].look
      const f = stage - i
      const e = f * f * (3 - 2 * f)
      const tall = halfW < halfH * 1.05
      const pa = tall ? a.tall : a.wide
      const pb = tall ? b.tall : b.wide
      const fit = tall ? Math.min(0.95, halfW / 2.2) : Math.min(1.1, halfW / 4.6)
      const fitOf = (l: Look) => (l.shape === DRIFT ? 1 : l.scale * fit)
      const t = uniforms.uTime.value

      uniforms.uFrom.value = a.shape
      uniforms.uTo.value = b.shape
      uniforms.uMix.value = a === b ? 0 : f
      uniforms.uScale.value = mix(fitOf(a), fitOf(b), e)
      uniforms.uLight.value = mix(a.light, b.light, e)
      uniforms.uOffset.value.set(mix(pa[0], pb[0], e) * halfW, mix(pa[1], pb[1], e) * halfH, 0)
      const calm = (l: Look) => (l.shape === DRIFT ? 0 : 1)
      const sway = mix(calm(a), calm(b), e)
      euler.set(
        mix(a.pitch, b.pitch, e) - seen.y * 0.12 * sway,
        mix(a.yaw, b.yaw, e) + (Math.sin(t * 0.22) * 0.26 + seen.x * 0.18) * sway,
        mix(a.roll, b.roll, e),
      )
      uniforms.uRot.value.setFromMatrix4(m4.makeRotationFromEuler(euler))
    }
    uniforms.uPointer.value.set(seen.x * halfW, seen.y * halfH, 0.4)
    uniforms.uPull.value = pull
    renderer.render(scene, camera)

    const settled = paused && stage === goal && uniforms.uIntro.value === 1 && pull < 0.004
    if (!settled && !document.hidden) frame = requestAnimationFrame(draw)
  }
  const wake = () => {
    if (!frame) {
      last = performance.now()
      frame = requestAnimationFrame(draw)
    }
  }

  const onPointer = (e: PointerEvent) => {
    if (paused) return
    const x = (e.clientX / window.innerWidth) * 2 - 1
    const y = 1 - (e.clientY / window.innerHeight) * 2
    if (aim.force < 0.02) Object.assign(seen, { x: mix(seen.x, x, 0.5), y: mix(seen.y, y, 0.5) })
    aim.x = x
    aim.y = y
    aim.force = Math.min(1, aim.force + 0.12)
    wake()
  }
  const onLost = (e: Event) => {
    e.preventDefault()
    canvas.style.opacity = '0'
  }
  const onRestored = () => {
    canvas.style.opacity = '1'
    wake()
  }

  const watch = new ResizeObserver(resize)
  watch.observe(canvas)
  watch.observe(document.body)
  window.addEventListener('scroll', wake, { passive: true })
  window.addEventListener('pointermove', onPointer, { passive: true })
  document.addEventListener('visibilitychange', wake)
  canvas.addEventListener('webglcontextlost', onLost)
  canvas.addEventListener('webglcontextrestored', onRestored)
  resize()

  return {
    setPaused: (value) => {
      paused = value || still
      wake()
    },
    dispose: () => {
      cancelAnimationFrame(frame)
      frame = -1
      watch.disconnect()
      window.removeEventListener('scroll', wake)
      window.removeEventListener('pointermove', onPointer)
      document.removeEventListener('visibilitychange', wake)
      canvas.removeEventListener('webglcontextlost', onLost)
      canvas.removeEventListener('webglcontextrestored', onRestored)
      geometry.dispose()
      needle.dispose()
      material.dispose()
      texPos.dispose()
      texDir.dispose()
      renderer.dispose()
    },
  }
}
