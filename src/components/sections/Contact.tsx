import React from 'react'
import { useI18n } from '../../hooks/useI18n'
import { PinWave } from '../ui/PinWave'
import { RiseTitle } from '../ui/RiseTitle'

const EMAIL = 'danielsilva.eng.pt@gmail.com'

export const Contact: React.FC = () => {
  const { lang } = useI18n()
  const pt = lang === 'pt'
  const link = 'text-text-secondary hover:text-brand-accent transition-colors'

  return (
    <section id="contacto" className="py-28 sm:py-44">
      <div className="max-w-content mx-auto px-6 lg:px-12">
        <RiseTitle
          text={pt ? 'Vamos falar.' : 'Let’s talk.'}
          className="text-4xl sm:text-6xl font-light tracking-tight leading-[1.08] text-text-primary mb-6"
        />
        <p className="text-lg leading-relaxed text-text-secondary max-w-[52ch] mb-2">
          {pt
            ? 'Procuro uma oportunidade como júnior em IA, que possa conciliar com o mestrado a partir de 2027.'
            : 'Looking for a junior AI role that I can combine with a master’s degree from 2027.'}
        </p>
        <p className="text-sm text-text-tertiary mb-14">
          {pt
            ? 'Disponível para trabalho presencial, híbrido ou remoto, em Portugal ou no estrangeiro.'
            : 'Available for on-site, hybrid, or remote positions in Portugal or globally.'}
        </p>

        <a
          href={`mailto:${EMAIL}`}
          className="email-link inline-block text-[clamp(1.15rem,4.6vw,3.5rem)] font-medium tracking-tight text-text-primary break-all pb-2"
        >
          {EMAIL}
        </a>

        <div className="mt-12 flex flex-wrap gap-x-8 gap-y-3 text-sm">
          <a href="https://github.com/danielsilvaengpt" target="_blank" rel="noreferrer" className={link}>GitHub</a>
          <a href="https://www.linkedin.com/in/daniel-silva-eng-pt/" target="_blank" rel="noreferrer" className={link}>LinkedIn</a>
          <a href="./assets/cv/Daniel_Silva_CV_PT.pdf" target="_blank" rel="noreferrer" className={link}>CV (PT)</a>
          <a href="./assets/cv/Daniel_Silva_CV_EN.pdf" target="_blank" rel="noreferrer" className={link}>CV (EN)</a>
        </div>
      </div>
      <PinWave />
    </section>
  )
}
