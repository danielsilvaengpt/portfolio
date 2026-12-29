import type { SVGProps } from 'react'

export const Board = (props: SVGProps<SVGSVGElement>) => <svg viewBox="0 0 1200 684" className="drawing" aria-hidden="true" {...props} />

interface TextProps { x: number; y: number; lines: string[]; className?: string; gap?: number; anchor?: 'start' | 'middle' | 'end' }
export const Lines = ({ x, y, lines, className, gap = 25, anchor }: TextProps) => (
  <text x={x} y={y} className={className} textAnchor={anchor}>
    {lines.map((l, i) => <tspan key={i} x={x} dy={i ? gap : 0}>{l}</tspan>)}
  </text>
)
/** Data on its way: light that runs along the lines, only while the drawing is in view */
export const Flow = ({ d }: { d: string }) => <path d={d} className="flow" />
export const Shot = ({ name, alt }: { name: string; alt: string }) => (
  <img src={`./assets/work/${name}.webp`} alt={alt} width="1200" height="684" loading="lazy" decoding="async" draggable={false} className="block w-full h-full" />
)
