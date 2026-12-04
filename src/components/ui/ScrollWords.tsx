import React, { useEffect, useRef } from 'react'

/** A sentence that lights up word by word as it is scrolled past */
export const ScrollWords: React.FC<{ text: string; className: string }> = ({ text, className }) => {
  const ref = useRef<HTMLParagraphElement>(null)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const update = () => {
      const el = ref.current
      if (!el) return
      const top = el.getBoundingClientRect().top
      const read = (window.innerHeight * 0.85 - top) / (window.innerHeight * 0.45)
      const words = el.children
      for (let i = 0; i < words.length; i++) {
        ;(words[i] as HTMLElement).style.opacity = i / words.length < read ? '1' : '0.22'
      }
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [text])

  return (
    <p ref={ref} className={className}>
      {text.split(' ').map((word, i) => (
        <span key={`${word}-${i}`} className="transition-opacity duration-300">
          {word}{' '}
        </span>
      ))}
    </p>
  )
}
