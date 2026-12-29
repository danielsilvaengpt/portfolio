import React from 'react'
import { useScrollSpy } from '../../hooks/useScrollSpy'
import { useI18n } from '../../hooks/useI18n'
import { PROJECTS } from '../../data/projects'
import { InView } from '../ui/InView'

const IDS = PROJECTS.map((p) => p.id)
const at = (i: number) => ({ '--i': i }) as React.CSSProperties

/** One screen per project. The metal behind takes the form named by data-stage. */
export const Projects: React.FC = () => {
  const { lang } = useI18n()
  const { active } = useScrollSpy(IDS)
  const pt = lang === 'pt'

  return (
    <section id="projetos" aria-labelledby="projetos-titulo" className="relative">
      <div className="sticky top-16 z-20 bg-dark-base/80 backdrop-blur-lg">
        <div className="max-w-content mx-auto px-6 lg:px-12 h-14 flex items-center justify-between gap-8">
          <h2 id="projetos-titulo" className="text-base font-medium">{pt ? 'Projetos' : 'Projects'}</h2>
          <nav aria-label={pt ? 'Lista de projetos' : 'Project list'} className="hidden lg:flex gap-7 text-sm">
            {PROJECTS.map((p) => (
              <a
                key={p.id}
                href={`#${p.id}`}
                aria-current={active === p.id ? 'true' : undefined}
                className="text-text-tertiary hover:text-text-primary aria-[current=true]:text-text-primary transition-colors"
              >
                {p.short}
              </a>
            ))}
          </nav>
        </div>
      </div>

      {PROJECTS.map((proj) => (
        <article
          key={proj.id}
          id={proj.id}
          data-stage={proj.id}
          className="max-w-content mx-auto px-6 lg:px-12 min-h-[115svh] flex items-end lg:items-center pb-16 lg:pb-0"
        >
          <InView className="w-full lg:max-w-[34rem]">
            <p className="fade text-text-tertiary mb-4 tabular-nums">{proj.period}</p>
            <h3 className="wide text-[clamp(1.75rem,3.5vw,3rem)] font-medium leading-[1.08] tracking-tight mb-6">
              <span className="slot"><span>{pt ? proj.titlePt : proj.titleEn}</span></span>
            </h3>
            <p className="fade text-base sm:text-lg leading-relaxed text-text-secondary mb-6" style={at(2)}>
              {pt ? proj.descriptionPt : proj.descriptionEn}
            </p>
            <p className="fade text-sm text-text-tertiary mb-8" style={at(3)}>{(!pt && proj.techEn) || proj.tech}</p>
            <div className="fade flex gap-7 font-medium" style={at(4)}>
              {proj.links.map((link) => (
                <a key={link.url} href={link.url} target="_blank" rel="noreferrer" className="link">
                  {pt ? link.labelPt : link.labelEn}
                  <span className="sr-only">: {pt ? proj.titlePt : proj.titleEn}</span>
                </a>
              ))}
            </div>
          </InView>
        </article>
      ))}
    </section>
  )
}
