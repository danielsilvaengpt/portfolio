import React from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'

/** Rolls from one period to the next, one character at a time */
export const Odometer: React.FC<{ value: string }> = ({ value }) => {
  const still = useReducedMotion()
  return (
    <span className="inline-flex overflow-hidden tabular-nums leading-none py-[0.08em]">
      {[...value].map((char, i) => (
        <span key={i} className="relative inline-block">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={char}
              className="inline-block"
              initial={still ? false : { y: '110%' }}
              animate={{ y: 0 }}
              exit={still ? { opacity: 0 } : { y: '-110%' }}
              transition={{ duration: still ? 0 : 0.7, delay: still ? 0 : i * 0.03, ease: [0.16, 1, 0.3, 1] }}
            >
              {char}
            </motion.span>
          </AnimatePresence>
        </span>
      ))}
    </span>
  )
}
