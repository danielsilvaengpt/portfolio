import type { Ref } from 'react'
import { useI18n } from '../hooks/useI18n'

export function Handle({ ref, pill }: { ref: Ref<HTMLDivElement>; pill: Ref<HTMLDivElement> }) {
  const pt = useI18n().lang === 'pt'
  return (
    <div
      ref={ref}
      className="handle"
      role="slider"
      tabIndex={0}
      aria-label={pt ? 'Linha entre o resultado e o que está por trás' : 'Line between the result and what is behind it'}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={60}
      aria-orientation="horizontal"
    >
      <i className="beam" />
      <div ref={pill} className="pill">
        <span data-to="1">{pt ? 'Resultado' : 'Result'}</span>
        <svg viewBox="0 0 26 12" aria-hidden="true"><path d="M7 1L2 6l5 5M19 1l5 5-5 5" /></svg>
        <span data-to="0">{pt ? 'Por trás' : 'Behind it'}</span>
      </div>
    </div>
  )
}
