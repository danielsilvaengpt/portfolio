import React from 'react'
import { useI18n } from '../../hooks/useI18n'

export const Hero: React.FC = () => {
  const { lang } = useI18n()
  const pt = lang === 'pt'

  return (
    <section className="max-w-2xl mx-auto px-6 min-h-[70svh] flex flex-col items-center justify-center text-center">
      <h1 className="text-4xl sm:text-6xl font-semibold tracking-tight text-text-primary mb-5">Daniel Silva</h1>
      <p className="text-lg sm:text-xl text-text-secondary mb-2">
        {pt ? 'Da programação aos agentes.' : 'From programming to agents.'}
      </p>
      <p className="text-sm text-text-tertiary mb-10">
        {pt
          ? 'Engenheiro informático júnior · IA, RAG e agentes · Aveiro'
          : 'Junior computer engineer · AI, RAG and agents · Aveiro'}
      </p>
      <div className="flex items-center gap-6 text-sm font-medium">
        <a
          href={pt ? './assets/cv/Daniel_Silva_CV_PT.pdf' : './assets/cv/Daniel_Silva_CV_EN.pdf'}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center h-11 px-6 rounded-full bg-text-primary text-dark-base hover:bg-white transition-colors"
        >
          {pt ? 'Descarregar CV' : 'Download CV'}
        </a>
        <a href="#projetos" className="link">
          {pt ? 'Ver projetos' : 'View projects'}
        </a>
      </div>
    </section>
  )
}
