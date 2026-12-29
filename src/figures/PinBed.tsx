import { Board, Lines } from './parts'
import { COUNT } from './pins'

// Both are drawn by pins.ts, frame by frame
export const PinsFront = ({ alt }: { alt: string }) => <div className="pins"><canvas data-pins role="img" aria-label={alt} /></div>

export function PinsBehind({ pt }: { pt: boolean }) {
  return (
    <div className="pins">
      <canvas data-pins />
      <Board>
        <text x="484" y="62" className="h">{pt ? 'Altura de cada pino' : 'Height of each pin'}</text>
        <Lines x={484} y={94} lines={pt ? ['É a do ponto da superfície mais próximo:', 'd = √((x − xₘ)² + (y − yₘ)²)'] : ['Taken from the closest surface point:', 'd = √((x − xₘ)² + (y − yₘ)²)']} />
        <text x="34" y="652">{COUNT} {pt ? 'pinos' : 'pins'}</text>
      </Board>
    </div>
  )
}
