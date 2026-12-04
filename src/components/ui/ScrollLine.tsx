import React, { useEffect, useRef } from 'react'

/** Timeline spine that fills as the reader moves down the list it sits in */
export const ScrollLine: React.FC = () => {
  const ref = useRef<HTMLLIElement>(null)

  useEffect(() => {
    const update = () => {
      const line = ref.current
      const list = line?.parentElement
      if (!line || !list) return
      const box = list.getBoundingClientRect()
      const read = (window.innerHeight * 0.6 - box.top) / box.height
      line.style.transform = `scaleY(${Math.min(1, Math.max(0, read))})`
      for (const item of list.children) {
        if (item === line) continue
        item.toggleAttribute('data-reached', item.getBoundingClientRect().top < window.innerHeight * 0.6)
      }
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [])

  return (
    <li
      ref={ref}
      aria-hidden="true"
      className="absolute left-[5px] top-2 bottom-2 w-px origin-top bg-gradient-to-b from-brand-primary to-brand-accent opacity-60"
    />
  )
}
