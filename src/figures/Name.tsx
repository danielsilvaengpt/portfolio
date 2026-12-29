import { useBehind } from '../split/side'
import data from './name.json'
import { drawWord } from './bend'

const TOP = data.cap + 60
// The empty space every letter has on its sides, taken out to align with the margin
const SIDE = [Math.min(...data.words[0].on.map((p) => p[0])), Math.min(...data.words[1].on.map((p) => p[0]))]
/** The name: solid on one side; on the other, the points and handles it is drawn with */
export function Name({ word }: { word: 0 | 1 }) {
  const behind = useBehind()
  const w = data.words[word]
  const d = drawWord(word)
  const left = SIDE[word]
  const width = Math.max(...w.on.map((p) => p[0])) - left
  return (
    <svg viewBox={`${left} ${-TOP} ${width} ${TOP + 40}`} style={{ '--w': width } as React.CSSProperties} className="word" data-word={word} aria-hidden="true">
      {behind ? (
        <g fill="none" stroke="var(--line)" vectorEffect="non-scaling-stroke">
          {[0, -data.x, -data.cap].map((y) => <path key={y} d={`M-3000 ${y}H9000`} className="hair" />)}
          {w.stems.map((x) => <path key={x} d={`M${x} ${-data.cap - 110}V150`} className="hair" />)}
          <path data-part="outline" d={d.outline} stroke="#fff" className="hair-2" />
          <path data-part="arms" d={d.arms} stroke="var(--draw)" className="hair" />
          <path data-part="off" d={d.off} fill="var(--page)" stroke="var(--draw)" className="hair" />
          <path data-part="on" d={d.on} fill="#fff" stroke="none" />
          <g fill="var(--draw)" stroke="none" className="measure" textAnchor="middle">
            {w.stems.slice(1).map((x, i) => <text key={x} x={(x + w.stems[i]) / 2} y="112">{x - w.stems[i]}</text>)}
          </g>
        </g>
      ) : (
        <path data-part="outline" d={d.outline} fill="currentColor" />
      )}
    </svg>
  )
}
