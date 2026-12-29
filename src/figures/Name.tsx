import { useBehind } from '../split/side'
import data from './name.json'

const TOP = data.cap + 60
// The empty space every letter has on its sides, taken out to align with the margin
const SIDE = [Math.min(...data.words[0].on.map((p) => p[0])), Math.min(...data.words[1].on.map((p) => p[0]))]
/** The name: solid on one side; on the other, the points and handles it is drawn with */
export function Name({ word }: { word: 0 | 1 }) {
  const behind = useBehind()
  const w = data.words[word]
  const left = SIDE[word]
  const width = Math.max(...w.on.map((p) => p[0])) - left
  return (
    <svg viewBox={`${left} ${-TOP} ${width} ${TOP + 40}`} style={{ '--w': width } as React.CSSProperties} className="word" aria-hidden="true">
      {behind ? (
        <g fill="none" stroke="var(--line)" vectorEffect="non-scaling-stroke">
          {[0, -data.x, -data.cap].map((y) => <path key={y} d={`M-3000 ${y}H9000`} className="hair" />)}
          {w.stems.map((x) => <path key={x} d={`M${x} ${-data.cap - 110}V150`} className="hair" />)}
          <path d={w.d} stroke="#fff" className="hair-2" />
          <path d={w.arms.map(([a, b, c, d, e, f]) => `M${a} ${b}L${c} ${d}L${e} ${f}`).join('')} stroke="var(--draw)" className="hair" />
          <g fill="var(--page)" stroke="var(--draw)">
            {w.off.map(([x, y], i) => <circle key={i} cx={x} cy={y} r="5.5" className="hair" />)}
          </g>
          <g fill="#fff" stroke="none">
            {w.on.map(([x, y], i) => <rect key={i} x={x - 6} y={y - 6} width="12" height="12" />)}
          </g>
          <g fill="var(--draw)" stroke="none" className="measure" textAnchor="middle">
            {w.stems.slice(1).map((x, i) => <text key={x} x={(x + w.stems[i]) / 2} y="112">{x - w.stems[i]}</text>)}
          </g>
        </g>
      ) : (
        <path d={w.d} fill="currentColor" />
      )}
    </svg>
  )
}
