import React from 'react'
import { useI18n } from '../../hooks/useI18n'
import { Constellation } from '../ui/Constellation'

const STEPS = [
  {
    titlePt: 'As coisas com que trabalho',
    titleEn: 'The things I work with',
    textPt: 'Juntei-as por área: IA e dados, processos e ERP, web e, por fim, CNC e CAD.',
    textEn: 'I grouped them by area: AI and data, processes and ERP, web, and CNC and CAD.',
  },
  {
    titlePt: 'Onde as usei',
    titleEn: 'Where I used them',
    textPt: 'Cada linha liga um projeto ou o estágio a algo que usei nele.',
    textEn: 'Each line links a project or the internship to something I used in it.',
  },
  {
    titlePt: 'O que ainda não sei',
    titleEn: 'What I do not know yet',
    textPt: 'Ainda não trabalhei com sistemas embebidos nem com Edge AI. Quero aprender essas áreas no mestrado.',
    textEn: 'I have not worked with embedded systems or Edge AI yet. I want to learn them in the master’s.',
  },
]

const Step: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="min-h-[calc(100svh-4rem)] flex items-end md:items-center pb-6 md:pb-0">
    <div className="max-w-content w-full mx-auto px-6 lg:px-12">
      <div className="md:max-w-[28rem] pt-8 md:pt-0 bg-[linear-gradient(transparent,rgb(27_30_33/0.9)_2rem)] md:bg-none">
        {children}
      </div>
    </div>
  </div>
)

export const Hero: React.FC = () => {
  const { lang } = useI18n()
  const pt = lang === 'pt'

  return (
    <section className="relative">
      <div className="sticky top-16 h-[calc(100svh-4rem)] overflow-hidden">
        <Constellation lang={lang} />
      </div>

      {/* Text scrolls over the pinned constellation */}
      <div className="relative z-10 -mt-[calc(100svh-4rem)] pointer-events-none [&_a]:pointer-events-auto">
        <Step>
          <p className="text-xs text-brand-accent mb-3">
            {pt ? 'Estou em Aveiro e disponível para trabalhar' : 'Based in Aveiro and available for work'}
          </p>
          <h1 className="hero-title text-4xl sm:text-6xl tracking-tighter leading-[1.04] mb-5">
            <span className="block font-semibold text-text-primary">Daniel Silva</span>
            <span className="block font-light text-text-primary">
              {pt ? 'Da programação aos agentes.' : 'From programming to agents.'}
            </span>
          </h1>
          <p className="text-base sm:text-lg text-text-primary mb-2">
            {pt
              ? 'Engenheiro informático júnior, focado em IA, RAG e agentes'
              : 'Junior computer engineer, focused on AI, RAG and agents'}
          </p>
          <p className="text-sm sm:text-base text-text-secondary leading-relaxed mb-5">
            {pt
              ? 'Num estágio, programei uma máquina CNC de matriz de pinos, e foi daí que veio esta animação. Desce a página para veres o resto.'
              : 'In an internship I programmed a pin-array CNC machine, which inspired this animation. Scroll for the rest.'}
          </p>
          <div className="flex flex-wrap gap-3">
            <a
              href="#projetos"
              className="inline-flex items-center px-6 h-11 bg-brand-primary text-dark-base font-medium text-sm rounded-lg hover:shadow-glow transition-shadow"
            >
              {pt ? 'Ver projetos' : 'Explore projects'}
            </a>
            <a
              href={pt ? './assets/cv/Daniel_Silva_CV_PT.pdf' : './assets/cv/Daniel_Silva_CV_EN.pdf'}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center px-6 h-11 border border-border-hover text-text-primary rounded-lg font-medium text-sm hover:border-brand-accent transition-colors"
            >
              {pt ? 'Descarregar CV' : 'Download CV'}
            </a>
          </div>
        </Step>

        {STEPS.map((step) => (
          <Step key={step.titleEn}>
            <h2 className="text-3xl sm:text-5xl font-light tracking-tight leading-[1.1] text-text-primary mb-3">
              {pt ? step.titlePt : step.titleEn}
            </h2>
            <p className="text-base text-text-secondary leading-relaxed">{pt ? step.textPt : step.textEn}</p>
          </Step>
        ))}
      </div>
    </section>
  )
}
