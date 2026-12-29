import React, { useEffect, useRef } from 'react'
import type { Engine } from './engine'

/** The metal behind the page. Loaded after the text, and optional: without WebGL the page still reads. */
export const Filings: React.FC<{ paused: boolean }> = ({ paused }) => {
  const canvas = useRef<HTMLCanvasElement>(null)
  const engine = useRef<Engine | null>(null)
  const pausedRef = useRef(paused)

  useEffect(() => {
    pausedRef.current = paused
    engine.current?.setPaused(paused)
  }, [paused])

  useEffect(() => {
    let live = true
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    Promise.all([import('./engine'), document.fonts.load('500 100px "Archivo Variable"').catch(() => [])])
      .then(([{ createFilings }]) => {
        if (!live || !canvas.current) return
        engine.current = createFilings(canvas.current, still)
        engine.current.setPaused(pausedRef.current)
      })
      .catch(() => {
        if (canvas.current) canvas.current.style.display = 'none'
      })
    return () => {
      live = false
      engine.current?.dispose()
      engine.current = null
    }
  }, [])

  return <canvas ref={canvas} aria-hidden="true" className="fixed inset-x-0 top-0 w-full h-[100lvh] pointer-events-none" />
}
