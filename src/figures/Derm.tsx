import { Board, Flow, Lines } from './parts'

const OUT = [695.5, 798.7, 901.9, 1005, 1108]
const P = [0, 97.9, 0, 0, 2.1]
// What the network sees, exactly over the photograph; and its five outputs, under each bar
export function DermBehind({ pt }: { pt: boolean }) {
  const units = Array.from({ length: 24 }, (_, i) => 640 + i * 23)
  const n = (v: number) => v.toLocaleString(pt ? 'pt-PT' : 'en-GB', { minimumFractionDigits: 1 }) + '%'
  return (
    <Board>
      <image href="./assets/work/seen.webp" x="80" y="60" width="500" height="500" className="pixels" />
      <image href="./assets/work/seen-more.webp" x="80" y="572" width="500" height="83.3" />
      <rect x="80" y="60" width="500" height="500" className="l2" />
      <path d="M163.3 572v83.3M246.6 572v83.3M330 572v83.3M413.3 572v83.3M496.6 572v83.3" stroke="var(--page)" strokeWidth="6" />
      <text x="640" y="88" className="h">MobileNetV2</text>
      <Lines x={640} y={120} lines={pt ? ['Já treinada, ficou congelada.', '2 257 984 parâmetros'] : ['Pretrained and kept frozen.', '2,257,984 parameters']} />
      <path d="M580 176H640" className="l" />
      {units.map((x) => <g key={x}>{OUT.map((o, i) => <path key={o} d={`M${x} 226L${o} 396`} className={i === 1 ? 'l' : 'l faint'} />)}</g>)}
      <path d="M640 176H1169" className="l2" />
      {units.map((x) => <path key={x} d={`M${x} 176V218`} className="l" />)}
      {units.map((x) => <circle key={x} cx={x} cy="222" r="5" className="solid" />)}
      <Flow d={'M580 176H1169' + units.map((x) => `M${x} 176V222L${OUT[1]} 396`).join('')} />
      {OUT.map((x, i) => (
        <g key={x}>
          <circle cx={x} cy="419" r="22" className={i === 1 ? 'solid' : 'l2 fill'} />
          <text x={x} y="470" textAnchor="middle" className={i === 1 ? 'h2' : ''}>{n(P[i])}</text>
        </g>
      ))}
      <text x="640" y="538" className="h">{pt ? '492 neurónios, 5 saídas' : '492 neurons, 5 outputs'}</text>
      <Lines x={640} y={570} lines={pt
        ? ['A parte que treinámos: 632 717 parâmetros.', 'O tamanho foi escolhido por Random Search.']
        : ['The part we trained: 632,717 parameters.', 'Its size was chosen by random search.']} />
    </Board>
  )
}
