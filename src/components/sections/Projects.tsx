import React from 'react'
import { Section } from '../ui/Section'
import { useI18n } from '../../hooks/useI18n'
import { PROJECTS } from '../../data/projects'

export const Projects: React.FC = () => {
  const { lang } = useI18n()

  return (
    <Section id="projetos" title={lang === 'pt' ? 'Projetos' : 'Projects'}>
      <ul className="space-y-12">
        {PROJECTS.map((proj) => (
          <li key={proj.id}>
            <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1 mb-2">
              <h3 className="text-lg font-medium text-text-primary">{lang === 'pt' ? proj.titlePt : proj.titleEn}</h3>
              <span className="text-sm text-text-tertiary whitespace-nowrap">{proj.period}</span>
            </div>
            <p className="leading-relaxed text-text-secondary mb-3">
              {lang === 'pt' ? proj.descriptionPt : proj.descriptionEn}
            </p>
            <div className="flex flex-wrap items-baseline gap-x-5 gap-y-2 text-sm">
              <span className="text-text-tertiary">{(lang === 'en' && proj.techEn) || proj.tech}</span>
              {proj.links.map((link) => (
                <a key={link.url} href={link.url} target="_blank" rel="noreferrer" className="link">
                  {lang === 'pt' ? link.labelPt : link.labelEn}
                </a>
              ))}
            </div>
          </li>
        ))}
      </ul>
    </Section>
  )
}
