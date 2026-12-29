import React from 'react'
import { useI18n } from '../../hooks/useI18n'
import { MagnetName } from '../ui/MagnetName'

export const Hero: React.FC = () => {
  const { lang } = useI18n()
  const pt = lang === 'pt'

  return (
    <section
      className="relative max-w-content mx-auto px-6 lg:px-12 min-h-[calc(100svh-4rem)] flex flex-col justify-end pb-10 sm:pb-14"
    >
      <h1 data-hero="name" aria-label="Daniel Silva" className="text-[19vw] sm:text-[min(10.5vw,9rem)] font-semibold tracking-[-0.045em] leading-[0.86] -ml-[0.05em]">
        <MagnetName />
      </h1>
      <div data-hero="foot" className="mt-8 sm:mt-10 flex flex-col md:flex-row md:items-end justify-between gap-8">
        <div>
          <p className="text-xl sm:text-2xl text-text-primary">
            {pt ? 'Da programação aos agentes.' : 'From programming to agents.'}
          </p>
          <p className="mt-2 text-base text-text-secondary">
            {pt
              ? 'Engenheiro informático júnior, focado em IA, RAG e agentes. Aveiro.'
              : 'Junior computer engineer, focused on AI, RAG and agents. Aveiro, Portugal.'}
          </p>
        </div>
        <div className="flex items-center gap-7 font-medium shrink-0">
          <a
            href={pt ? './assets/cv/Daniel_Silva_CV_PT.pdf' : './assets/cv/Daniel_Silva_CV_EN.pdf'}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center h-12 px-7 rounded-full bg-text-primary text-dark-base hover:bg-white transition-colors"
          >
            {pt ? 'Descarregar CV' : 'Download CV'}
          </a>
          <a href="#percurso" className="link">{pt ? 'Ver percurso' : 'View my work'}</a>
        </div>
      </div>
    </section>
  )
}
