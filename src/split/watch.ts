/** Marks the pictures in view, on both sides, so that nothing moves where nobody is looking */
export function watch() {
  const front = [...document.querySelectorAll('.front [data-figure]')]
  const behind = [...document.querySelectorAll('.behind [data-figure]')]
  const seen = new IntersectionObserver((entries) => {
    for (const e of entries) behind[front.indexOf(e.target)]?.classList.toggle('live', e.isIntersecting)
  })
  front.forEach((f) => seen.observe(f))
  return () => seen.disconnect()
}
