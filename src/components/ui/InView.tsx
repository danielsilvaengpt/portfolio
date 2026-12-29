import React from 'react'
import { useInView } from 'react-intersection-observer'

/** Marks its subtree with data-in once seen; .slot and .fade children animate from it */
export const InView: React.FC<{ className?: string; children: React.ReactNode }> = ({ className, children }) => {
  const { ref, inView } = useInView({ triggerOnce: true, rootMargin: '0px 0px -12% 0px' })
  return (
    <div ref={ref} data-in={inView} className={className}>
      {children}
    </div>
  )
}
