// Whoever asked their system for less motion gets a still site, and a button to turn it on just here
const KEY = 'portfolio-motion'
export const asksForLess = matchMedia('(prefers-reduced-motion: reduce)').matches

let moving = !asksForLess
try {
  if (localStorage.getItem(KEY) === 'on') moving = true
} catch { /* storage is blocked */ }

const mark = () => document.documentElement.toggleAttribute('data-still', !moving)
mark()

export const isStill = () => !moving
export function setMoving(on: boolean) {
  moving = on
  mark()
  try {
    if (on) localStorage.setItem(KEY, 'on')
    else localStorage.removeItem(KEY)
  } catch { /* storage is blocked */ }
}

/** Where the line is and how fast it goes, for what reacts to it */
export const line = { x: 0, pace: 0, moved: () => {} }
