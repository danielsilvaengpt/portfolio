import { Board, Flow, Lines } from './parts'

// Each part of the recipe ticket, in the same place, and the agent that writes it
export function MiseBehind({ pt }: { pt: boolean }) {
  const steps = pt
    ? [
        ['FastAPI', ['Recebe o pedido e junta', 'o que há na despensa']],
        ['Chef', ['Propõe dois pratos', 'e escolhe o melhor']],
        ['Redator', ['Escreve quantidades e passos,', 'e separa o que há do que falta']],
        ['Revisor', ['Confirma segurança, restrições', 'e coerência antes de entregar']],
      ]
    : [
        ['FastAPI', ['Takes the request and adds', 'what is in the pantry']],
        ['Chef', ['Suggests two dishes', 'and picks the better one']],
        ['Writer', ['Writes amounts and steps, and', 'splits what is there from what is not']],
        ['Reviewer', ['Checks safety, restrictions', 'and consistency before serving']],
      ]
  const from = [92, 226, 380, 548]
  const to = [195, 272, 490, 666]
  const boxes = [[707, 180, 319, 29], [707, 248, 319, 74], [707, 350, 319, 272], [707, 640, 319, 40]]
  return (
    <Board>
      <path d="M681 684V146H1053V684" className="l" />
      <path d="M694 146V134H1040V146" className="l" />
      {boxes.map(([x, y, w, h], i) => <rect key={i} x={x} y={y} width={w} height={h} className={i === 0 ? 'l' : 'l2'} />)}
      {[0, 1, 2, 3, 4].map((i) => (
        <g key={i}>
          <path d={`M707 ${431 + i * 47.5}H1026`} className="l" opacity={i === 4 ? 0 : 1} />
          <rect x={i === 4 ? 953 : 941} y={395 + i * 47.5} width={i === 4 ? 73 : 85} height="23" className={i === 4 ? 'solid' : 'l2'} />
          <path d={`M720 ${407 + i * 47.5}h${[110, 74, 116, 60, 150][i]}`} className="bar" />
        </g>
      ))}
      <path d="M720 274h260M720 298h130" className="bar" />
      <path d="M720 195h90M860 195h150" className="bar" />
      {steps.map(([title, text], i) => (
        <g key={title as string}>
          <path d={`M470 ${from[i] - 8}H590V${to[i]}H700`} className="l2" />
          <path d={`M692 ${to[i] - 5}l9 5l-9 5`} className="l2" />
          <Flow d={`M470 ${from[i] - 8}H590V${to[i]}H700`} />
          <circle cx="100" cy={from[i] - 9} r="7" className="solid" />
          <text x="130" y={from[i]} className="h">{title}</text>
          <Lines x={130} y={from[i] + 32} lines={text as string[]} />
        </g>
      ))}
      <path d={`M100 ${from[0] + 4}V${from[3] - 22}`} className="l2" />
      <Flow d={`M100 ${from[0] + 4}V${from[3] - 22}`} />
    </Board>
  )
}
