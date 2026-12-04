import React from 'react'
import { useInView } from 'react-intersection-observer'

/** Marks its subtree with data-in once seen; the CSS decides what moves */
export const InView: React.FC<{ children: React.ReactNode; className?: string }> = ({
  children,
  className,
}) => {
  const { ref, inView } = useInView({ triggerOnce: true, threshold: 0.2 })

  return (
    <div ref={ref} className={className} data-in={inView || undefined}>
      {children}
    </div>
  )
}
