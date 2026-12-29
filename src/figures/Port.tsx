import { Board, Flow, Lines } from './parts'

// Every panel of the dashboard becomes the table that feeds it
export function PortBehind({ pt }: { pt: boolean }) {
  const columns = [[88, 'cidade'], [197, 'ano'], [265, 'mes'], [328, 'data'], [387, 'tipo'], [532, 'nome'], [704, 'nome']] as const
  return (
    <Board>
      <rect x="5" y="4" width="593" height="382" className="l2" />
      <text x="34" y="52" className="h">localizacao</text>
      <Lines x={34} y={88} lines={['idlocalizacao', 'pais', 'cidade']} gap={27} />
      <path d="M88 386V432" className="l2" />
      <path d="M34 176h170l60 60h90l46-46h150" className="l" />
      <path d="M34 300h90l70-70h210l60 60h86" className="l" />

      <rect x="612" y="34" width="580" height="350" className="l2" />
      <rect x="616" y="38" width="272" height="124" className="l" />
      <rect x="916" y="38" width="268" height="124" className="l" />
      <text x="640" y="82" className="h">tempo</text>
      <text x="640" y="116">semestre, trimestre</text>
      <Lines x={640} y={214} lines={['idtempo', 'data_completa', 'ano, mes']} gap={27} />
      <text x="940" y="82" className="h">classeduracao</text>
      <text x="940" y="116">duracao</text>
      <path d="M612 176H1192M905 176V384" className="l" />
      <path d="M640 384V404H328M265 404H640M197 404H265M197 404V432M265 404V432M328 404V432" className="l2" />

      <rect x="924" y="196" width="250" height="170" className="solid" />
      <Lines x={944} y={244} lines={['soma de', 'totaltaxas']} className="h dark" gap={32} />
      <text x="944" y="332" className="dark">{pt ? 'receita total' : 'total revenue'}</text>
      <path d="M1124 366V432" className="l2" />

      <rect x="5" y="432" width="1187" height="246" className="l2" />
      {columns.map(([x, name], i) => (
        <g key={i}>
          <circle cx={x} cy="432" r="5" className="solid" />
          <text x={x} y="463" textAnchor="middle">{name}</text>
        </g>
      ))}
      {[[848, 'numerocontentores'], [1010, 'pesototal']].map(([x, name]) => <circle key={name} cx={x as number} cy="432" r="5" className="solid" />)}
      <circle cx="1124" cy="432" r="5" className="solid" />
      <path d="M5 480H1192" className="l" />
      <text x="34" y="526" className="h">viagens</text>
      <Lines x={34} y={562} lines={pt ? ['tabela de factos,', '1796 viagens'] : ['fact table,', '1796 trips']} />
      <path d="M387 480V520M532 480V520M704 480V520" className="l2" />
      <rect x="318" y="520" width="138" height="126" className="l2" />
      <Lines x={332} y={550} lines={['tipo_viagem', 'tipo']} gap={27} />
      <rect x="470" y="520" width="136" height="126" className="l2" />
      <Lines x={484} y={550} lines={['condutor', 'idade', 'certificacao']} gap={27} />
      <rect x="620" y="520" width="160" height="126" className="l2" />
      <Lines x={634} y={550} lines={['barco', 'tamanho, tipo', 'capacidade']} gap={27} />
      <path d="M780 583H850" className="l2" />
      <rect x="850" y="520" width="172" height="126" className="l2" />
      <Lines x={864} y={550} lines={['empresabarco', 'nome', 'pais']} gap={27} />
      <Flow d="M88 386V432M640 384V404H197V432M640 384V404H265V432M640 384V404H328V432M1124 432V366M387 520V480M532 520V480M704 520V480M850 583H780" />
      <Lines x={1046} y={550} lines={['MySQL', '+ CSV', '+ Python']} gap={27} className="h2" />
    </Board>
  )
}
