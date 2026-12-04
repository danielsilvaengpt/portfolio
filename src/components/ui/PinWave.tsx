import React from 'react'
import { useInView } from 'react-intersection-observer'

const PINS = Array.from({ length: 48 }, (_, i) => i)

/** The opening pin array, returning as a closing wave */
export const PinWave: React.FC = () => {
  const { ref, inView } = useInView()

  return (
    <div ref={ref} data-in={inView || undefined} aria-hidden="true" className="max-w-content mx-auto px-6 lg:px-12 mt-24">
      <div className="flex items-end justify-between h-20">
        {PINS.map((i) => (
          <span key={i} className="pin" style={{ animationDelay: `${i * -90}ms` }} />
        ))}
      </div>
    </div>
  )
}
