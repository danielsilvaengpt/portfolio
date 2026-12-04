import { useEffect, useRef, useState } from 'react'

/** Which section is being read, and how far down the page the reader is */
export function useScrollSpy(ids: string[]) {
  const [active, setActive] = useState('')
  const barRef = useRef<HTMLDivElement>(null)
  const key = ids.join()

  useEffect(() => {
    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight
      if (barRef.current) barRef.current.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`
      const line = window.innerHeight * 0.4
      const current = key
        .split(',')
        .filter((id) => (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) < line)
      setActive(current.at(-1) ?? '')
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [key])

  return { active, barRef }
}
