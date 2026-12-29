import React, { useEffect, useRef } from 'react'
import { useI18n } from '../hooks/useI18n'
import { createSpace, type Space } from './space'

export const WordSpace: React.FC<{ paused: boolean }> = ({ paused }) => {
  const { lang } = useI18n()
  const canvas = useRef<HTMLCanvasElement>(null)
  const space = useRef<Space | null>(null)
  const now = useRef({ lang, paused })

  useEffect(() => {
    now.current = { lang, paused }
    space.current?.setLang(lang)
    space.current?.setPaused(paused)
  }, [lang, paused])

  useEffect(() => {
    let live = true
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    // The words are painted once, so the typeface has to be there first
    document.fonts
      .load('450 26px "Archivo Variable"')
      .catch(() => [])
      .then(() => {
        if (!live || !canvas.current) return
        space.current = createSpace(canvas.current, now.current.lang, still)
        space.current.setPaused(now.current.paused)
        document.documentElement.dataset.space = 'ready'
      })
    return () => {
      live = false
      space.current?.dispose()
      space.current = null
    }
  }, [])

  return <canvas ref={canvas} aria-hidden="true" className="fixed inset-x-0 top-0 w-full h-[100lvh] pointer-events-none" />
}
