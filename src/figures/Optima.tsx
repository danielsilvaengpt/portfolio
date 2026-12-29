import { Board, Flow, Lines } from './parts'

type Task = [x: number, y: number, lines: string[], done?: boolean]
// The part of the BPMN model where the quotation is worked out. Filled: what the application now does.
export function OptimaBehind({ pt }: { pt: boolean }) {
  const lanes = pt ? ['Comunicação com o cliente', 'Engenharia', 'Serviços administrativos'] : ['Customer communication', 'Engineering', 'Administrative services']
  const tasks: Task[] = pt
    ? [
        [70, 92, ['Preparar dossier', 'do projeto']],
        [250, 312, ['Analisar', 'viabilidade']],
        [560, 268, ['Estimar custos', 'do material'], true],
        [560, 368, ['Justificar', 'recusa']],
        [560, 560, ['Analisar custos', 'e margem'], true],
        [800, 92, ['Consolidar', 'proposta']],
        [1018, 164, ['Comunicar', 'recusa']],
        [1018, 48, ['Enviar', 'proposta']],
      ]
    : [
        [70, 92, ['Prepare the', 'project file']],
        [250, 312, ['Check', 'feasibility']],
        [560, 268, ['Estimate', 'material costs'], true],
        [560, 368, ['Justify', 'the refusal']],
        [560, 560, ['Work out costs', 'and margin'], true],
        [800, 92, ['Put the quote', 'together']],
        [1018, 164, ['Send the', 'refusal']],
        [1018, 48, ['Send', 'the quote']],
      ]
  const gate = (x: number, y: number, plus?: boolean) => (
    <g key={`${x}`}>
      <path d={`M${x - 24} ${y}L${x} ${y - 24}L${x + 24} ${y}L${x} ${y + 24}Z`} className="l2 fill" />
      {plus && <path d={`M${x - 10} ${y}h20M${x} ${y - 10}v20`} className="l2" />}
    </g>
  )
  return (
    <Board>
      <path d="M10 14H1190V670H10ZM10 242H1190M10 462H1190" className="l" />
      {lanes.map((l, i) => <text key={l} x="30" y={[222, 442, 650][i]}>{l}</text>)}
      <path d="M232 125H254M278 149V200H331V312M278 149V200H232V594H560M412 345H440M488 345H512V301H560M512 345V401H560M722 301H752V149M722 401H752M722 594H752V301M776 125H800M986 101V81H1018M986 149V197H1018" className="l2" />
      <Flow d="M232 125H278V200H331V312M278 149V200H232V594H560M412 345H512V301H560M722 301H752V125H800M722 594H752V125H800M986 101V81H1018" />
      {gate(278, 125, true)}{gate(464, 345)}{gate(752, 125, true)}{gate(986, 125)}
      {tasks.map(([x, y, lines, done]) => (
        <g key={`${x}-${y}`}>
          <rect x={x} y={y} width="162" height="66" rx="9" className={done ? 'solid' : 'l2 fill'} />
          <Lines x={x + 12} y={y + 28} lines={lines} gap={24} className={done ? 'dark' : ''} />
        </g>
      ))}
      <rect x="800" y="560" width="22" height="22" rx="4" className="solid" />
      <Lines x={836} y={578} lines={pt ? ['Tarefas que a aplicação', 'passou a fazer'] : ['Tasks the application', 'now takes care of']} />
    </Board>
  )
}
