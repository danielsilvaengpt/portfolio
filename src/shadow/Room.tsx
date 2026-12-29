import { useEffect, useRef, useState } from 'react'
import type { Director } from './director'
import type { Stage } from './stage'

interface Props {
  lang: 'pt' | 'en'
  paused: boolean
  directorRef: React.RefObject<Director | null>
  onScene: (scene: number) => void
  /** This browser cannot draw the room */
  onFail: () => void
}

/** The dark room behind the page */
export function Room({ lang, paused, directorRef, onScene, onFail }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const stageRef = useRef<Stage | null>(null)
  const [life, setLife] = useState(0)
  const [ready, setReady] = useState(false)
  const latest = useRef({ lang, paused, onScene, onFail })

  useEffect(() => { latest.current = { lang, paused, onScene, onFail } })

  useEffect(() => {
    const canvas = canvasRef.current!
    let gone = false
    // The graphics card was taken away: start again on a new canvas
    const lost = (e: Event) => { e.preventDefault(); setLife((n) => n + 1) }
    canvas.addEventListener('webglcontextlost', lost)

    Promise.all([import('./stage'), import('./director')])
      .then(([{ createStage }, { direct }]) => {
        if (gone) return
        const modest = Math.min(innerWidth, innerHeight) < 700 || (navigator.hardwareConcurrency ?? 8) <= 4
        const stage = createStage(canvas, latest.current.lang, modest)
        if (!stage) return latest.current.onFail()
        stageRef.current = stage
        directorRef.current = direct(stage, canvas, {
          onScene: (n) => latest.current.onScene(n),
          onReady: () => setReady(true),
        })
        directorRef.current.setPaused(latest.current.paused)
      })
      .catch((error) => {
        console.error(error)
        if (!gone) latest.current.onFail()
      })

    return () => {
      gone = true
      canvas.removeEventListener('webglcontextlost', lost)
      directorRef.current?.destroy()
      directorRef.current = null
      stageRef.current?.destroy()
      stageRef.current = null
    }
  }, [life, directorRef])

  useEffect(() => {
    stageRef.current?.setLang(lang)
    directorRef.current?.redraw()
  }, [lang, directorRef])
  useEffect(() => { directorRef.current?.setPaused(paused) }, [paused, directorRef])

  return (
    <canvas
      key={life}
      ref={canvasRef}
      aria-hidden="true"
      className={`fixed inset-x-0 top-0 w-full h-lvh transition-opacity duration-700 ${ready ? 'opacity-100' : 'opacity-0'}`}
    />
  )
}
