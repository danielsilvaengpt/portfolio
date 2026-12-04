import React from 'react'
import { ProjectFlow } from '../ui/ProjectFlow'
import { Section } from '../ui/Section'
import { useI18n } from '../../hooks/useI18n'
import { PROJECTS } from '../../data/projects'

export const Projects: React.FC = () => {
  const { lang } = useI18n()

  return (
    <Section
      id="projetos"
      title={lang === 'pt' ? 'Projetos' : 'Projects'}
      intro={lang === 'pt' ? 'Projetos de estudo e de estágio: agentes de IA, modelação de processos, dados e automação.' : 'Study and internship projects: AI agents, process modeling, data and automation.'}
    >
      <ul className="border-t border-border-subtle">
        {PROJECTS.map((proj) => (
          <li key={proj.id} className="row group py-10">
            <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-2 mb-4">
              <h3 className="text-2xl sm:text-3xl font-medium tracking-tight text-text-primary transition-colors group-hover:text-brand-primary">
                {lang === 'pt' ? proj.titlePt : proj.titleEn}
              </h3>
              <span className="text-xs text-text-tertiary whitespace-nowrap">{proj.period}</span>
            </div>
            <p className="text-base leading-relaxed text-text-secondary max-w-[62ch] mb-6">
              {lang === 'pt' ? proj.descriptionPt : proj.descriptionEn}
            </p>
            <ProjectFlow id={proj.id} lang={lang} />
            <div className="flex flex-wrap items-center justify-between gap-4">
              <p className="text-sm text-text-tertiary">
                {(lang === 'en' && proj.techEn) || proj.tech}
              </p>
              <div className="flex gap-5">
                {proj.links.map((link) => (
                  <a
                    key={link.url}
                    href={link.url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-sm font-medium text-text-primary underline decoration-border-hover underline-offset-8 hover:decoration-brand-accent transition-colors"
                  >
                    {lang === 'pt' ? link.labelPt : link.labelEn}
                  </a>
                ))}
              </div>
            </div>
          </li>
        ))}
      </ul>
    </Section>
  )
}
