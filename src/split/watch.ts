/** Tells both sides what is in view: what has arrived draws itself, what has left stops moving */
export function watch() {
  const pick = (side: string, what: string) => [...document.querySelectorAll(`.${side} ${what}`)]
  const pair = (what: string) => new Map(pick('front', what).map((el, i) => [el, [el, pick('behind', what)[i]]]))
  const figures = pair('[data-figure]')
  const arrivals = pair('[data-arrive]')
  // So that every line, long or short, takes the same time to draw
  for (const line of document.querySelectorAll('.drawing :is(.l, .l2, .bar)')) line.setAttribute('pathLength', '1')

  const inView = new IntersectionObserver((entries) => {
    for (const e of entries) figures.get(e.target)?.forEach((el) => el.classList.toggle('live', e.isIntersecting))
  })
  const arrived = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting && e.boundingClientRect.top > 0) continue
      arrivals.get(e.target)?.forEach((el) => el.classList.add('in'))
      arrived.unobserve(e.target)
    }
  }, { rootMargin: '0px 0px -18% 0px' })
  figures.forEach((_, el) => inView.observe(el))
  arrivals.forEach((_, el) => arrived.observe(el))
  return () => { inView.disconnect(); arrived.disconnect() }
}
