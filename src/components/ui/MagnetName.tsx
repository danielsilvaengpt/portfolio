import React, { useEffect, useRef } from 'react'

const WORDS = ['Daniel', 'Silva']

/** The name, set in a variable typeface whose letters widen as the pointer gets close */
export const MagnetName: React.FC = () => {
  const root = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const el = root.current
    if (!el || !window.matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches) return
    const letters = [...el.querySelectorAll<HTMLElement>('.letter')]
    const width = letters.map(() => 100)
    let frame = 0
    let x = -1e4
    let y = -1e4

    const step = () => {
      frame = 0
      let moving = false
      const boxes = letters.map((l) => l.getBoundingClientRect())
      letters.forEach((letter, i) => {
        const b = boxes[i]
        const reach = b.height * 1.1
        const d = Math.hypot(x - (b.left + b.width / 2), (y - (b.top + b.height / 2)) * 0.8)
        const goal = 96 + 29 * Math.exp(-((d / reach) ** 2))
        const next = width[i] + (goal - width[i]) * 0.14
        if (Math.abs(goal - next) > 0.05) moving = true
        width[i] = next
        letter.style.setProperty('--w', next.toFixed(2))
      })
      if (moving) frame = requestAnimationFrame(step)
    }
    const onMove = (e: PointerEvent) => {
      if (window.scrollY > window.innerHeight) return
      x = e.clientX
      y = e.clientY
      if (!frame) frame = requestAnimationFrame(step)
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => {
      window.removeEventListener('pointermove', onMove)
      cancelAnimationFrame(frame)
    }
  }, [])

  let i = 0
  return (
    <span ref={root} data-letters aria-hidden="true" className="block w-fit">
      {WORDS.map((word) => (
        <span key={word} className="block sm:inline-block sm:mr-[0.22em] last:mr-0 whitespace-nowrap">
          {[...word].map((char) => (
            <span key={i} className="letter" style={{ '--i': i++ } as React.CSSProperties}>{char}</span>
          ))}
        </span>
      ))}
    </span>
  )
}
