import React from 'react'
import { useInView } from 'react-intersection-observer'
import { FLOWS } from '../../data/flows'
import type { Lang } from '../../hooks/useI18n'

/** Animated schematic of a project: stages appear in order, then a signal runs through */
export const ProjectFlow: React.FC<{ id: string; lang: Lang }> = ({ id, lang }) => {
  // Not triggerOnce: the looping signal stops while the row is off screen
  const { ref, inView } = useInView({ threshold: 0.6 })
  const stages = FLOWS[id]
  if (!stages) return null

  return (
    <div ref={ref} data-in={inView || undefined} className="mb-7">
      <ol
        className="flow flex flex-col sm:flex-row sm:items-center"
        aria-label={lang === 'pt' ? 'Como funciona' : 'How it works'}
      >
        {stages.map((s, i) => (
          <React.Fragment key={s.en}>
            {i > 0 && (
              <li aria-hidden="true" className="flow-link" style={{ '--i': i } as React.CSSProperties} />
            )}
            <li className="flow-node text-xs" style={{ '--i': i } as React.CSSProperties}>
              {s[lang]}
            </li>
          </React.Fragment>
        ))}
      </ol>
    </div>
  )
}
