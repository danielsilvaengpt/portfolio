import React from 'react'
import { useI18n } from '../../hooks/useI18n'
import { InView } from '../ui/InView'

const EMAIL = 'danielsilva.eng.pt@gmail.com'

export const Contact: React.FC = () => {
  const { lang } = useI18n()
  const pt = lang === 'pt'

  return (
    <section
      id="contacto"
      data-stage="contact"
      className="max-w-content mx-auto px-6 lg:px-12 min-h-[110svh] flex items-end lg:items-center pb-16 lg:pb-0"
    >
      <InView className="w-full lg:max-w-[38rem]">
        <h2 className="wide text-5xl sm:text-7xl font-medium tracking-tight leading-none mb-8">
          <span className="slot"><span>{pt ? 'Vamos falar.' : 'Let’s talk.'}</span></span>
        </h2>
        <p className="fade text-lg leading-relaxed text-text-secondary mb-3" style={{ '--i': 1 } as React.CSSProperties}>
          {pt
            ? 'Procuro uma oportunidade como júnior em IA, que possa conciliar com o mestrado a partir de 2027.'
            : 'Looking for a junior AI role that I can combine with a master’s degree from 2027.'}
        </p>
        <p className="fade text-text-tertiary mb-10" style={{ '--i': 2 } as React.CSSProperties}>
          {pt
            ? 'Disponível para trabalho presencial, híbrido ou remoto, em Portugal ou no estrangeiro.'
            : 'Available for on-site, hybrid, or remote positions in Portugal or globally.'}
        </p>
        <p className="fade" style={{ '--i': 3 } as React.CSSProperties}>
          <a href={`mailto:${EMAIL}`} className="link text-[clamp(1.15rem,2.6vw,2.1rem)] font-medium tracking-tight">{EMAIL}</a>
        </p>
        <div className="fade mt-10 flex flex-wrap gap-x-7 gap-y-4" style={{ '--i': 4 } as React.CSSProperties}>
          <a href="https://github.com/danielsilvaengpt" target="_blank" rel="noreferrer" className="link">GitHub</a>
          <a href="https://www.linkedin.com/in/daniel-silva-eng-pt/" target="_blank" rel="noreferrer" className="link">LinkedIn</a>
          <a href="./assets/cv/Daniel_Silva_CV_PT.pdf" target="_blank" rel="noreferrer" className="link">CV (PT)</a>
          <a href="./assets/cv/Daniel_Silva_CV_EN.pdf" target="_blank" rel="noreferrer" className="link">CV (EN)</a>
        </div>
      </InView>
    </section>
  )
}
