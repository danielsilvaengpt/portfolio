import React from 'react'
import { useI18n } from '../../hooks/useI18n'
import { Section } from '../ui/Section'

const EMAIL = 'danielsilva.eng.pt@gmail.com'

export const Contact: React.FC = () => {
  const { lang } = useI18n()
  const pt = lang === 'pt'

  return (
    <Section id="contacto" title={pt ? 'Contacto' : 'Contact'}>
      <p className="leading-relaxed text-text-secondary mb-2">
        {pt
          ? 'Procuro uma oportunidade como júnior em IA, que possa conciliar com o mestrado a partir de 2027.'
          : 'Looking for a junior AI role that I can combine with a master’s degree from 2027.'}
      </p>
      <p className="text-sm text-text-tertiary mb-8">
        {pt
          ? 'Disponível para trabalho presencial, híbrido ou remoto, em Portugal ou no estrangeiro.'
          : 'Available for on-site, hybrid, or remote positions in Portugal or globally.'}
      </p>
      <a href={`mailto:${EMAIL}`} className="link text-lg sm:text-2xl font-medium break-all">
        {EMAIL}
      </a>
      <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-sm">
        <a href="https://github.com/danielsilvaengpt" target="_blank" rel="noreferrer" className="link">GitHub</a>
        <a href="https://www.linkedin.com/in/daniel-silva-eng-pt/" target="_blank" rel="noreferrer" className="link">LinkedIn</a>
        <a href="./assets/cv/Daniel_Silva_CV_PT.pdf" target="_blank" rel="noreferrer" className="link">CV (PT)</a>
        <a href="./assets/cv/Daniel_Silva_CV_EN.pdf" target="_blank" rel="noreferrer" className="link">CV (EN)</a>
      </div>
    </Section>
  )
}
