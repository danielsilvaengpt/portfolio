import React from 'react'
import { ScrollLine } from '../ui/ScrollLine'
import { Section } from '../ui/Section'
import { useI18n } from '../../hooks/useI18n'

export const Experience: React.FC = () => {
  const { lang } = useI18n()

  const entries = [
    {
      period: '2026',
      titlePt: 'Estágio Curricular — Meight',
      titleEn: 'Engineering Internship — Meight',
      descPt: 'Integração na equipa de dados no projeto de Pesquisa Híbrida (Hybrid Search com pgvector) e conceção de ferramenta interna de onboarding operacional de clientes.',
      descEn: 'Collaborated on hybrid search architecture (sparse + dense retrieval on pgvector) and developed internal customer onboarding workflow tooling.',
    },
    {
      period: '2023–2026',
      titlePt: 'Licenciatura em Engenharia Informática — ISEC',
      titleEn: 'BSc in Computer Science & Engineering — ISEC',
      descPt: 'Ramo de Sistemas de Informação. Formação em arquitetura de bases de dados, modelação analítica, inteligência artificial e engenharia de software.',
      descEn: 'Information Systems branch. Focus on relational and vector database architectures, analytics pipelines, artificial intelligence, and software engineering.',
    },
    {
      period: '2023',
      titlePt: 'Medalha de Excelência — WorldSkills Portugal',
      titleEn: 'Medal of Excellence — WorldSkills Portugal',
      descPt: 'Distinção de elevado mérito técnico na categoria de Desenvolvimento de Aplicações Móveis no Campeonato Nacional das Profissões (WorldSkills Portugal 2023).',
      descEn: 'National distinction in Mobile Application Development at WorldSkills Portugal Skills Competition 2023.',
    },
    {
      period: '2023',
      titlePt: 'Estágio Internacional Erasmus+ — IWS (Málaga, Espanha)',
      titleEn: 'Erasmus+ International Internship — IWS (Málaga, Spain)',
      descPt: 'Desenvolvimento individual da aplicação web WaterWise Calculator com arquitetura assíncrona PHP e base de dados MySQL.',
      descEn: 'Solo engineering of WaterWise web calculator application using asynchronous PHP and MySQL.',
    },
    {
      period: '2021–2022',
      titlePt: 'Estágios Profissionais — OPTIMA',
      titleEn: 'Professional Internships — OPTIMA',
      descPt: 'Desenvolvimento do software Python CNC Modelling Controller e suporte à infraestrutura de controlo industrial.',
      descEn: 'Development of Python CNC Modelling Controller software and industrial infrastructure support.',
    },
  ]

  return (
    <Section
      id="experiencia"
      title={lang === 'pt' ? 'Experiência & Formação' : 'Experience & Education'}
      intro={lang === 'pt' ? 'Quatro estágios, a licenciatura em Engenharia Informática e uma Medalha de Excelência no WorldSkills Portugal.' : 'Four internships, a Computer Engineering degree and a Medal of Excellence at WorldSkills Portugal.'}
    >
      <ol className="relative before:absolute before:left-[5px] before:top-2 before:bottom-2 before:w-px before:bg-border-hover">
        <ScrollLine />
        {entries.map((item) => (
          <li key={item.titleEn} className="group relative pl-10 pb-14 last:pb-0">
            <span className="absolute left-0 top-0.5 w-[11px] h-[11px] rounded-full border border-brand-primary bg-dark-base z-10 transition-all duration-500 group-data-[reached]:bg-brand-accent group-data-[reached]:border-brand-accent" aria-hidden="true" />
            <p className="text-xs text-brand-accent mb-2">{item.period}</p>
            <h3 className="text-xl sm:text-2xl font-medium tracking-tight text-text-primary mb-2">
              {lang === 'pt' ? item.titlePt : item.titleEn}
            </h3>
            <p className="text-base leading-relaxed text-text-secondary max-w-[62ch]">
              {lang === 'pt' ? item.descPt : item.descEn}
            </p>
          </li>
        ))}
      </ol>
    </Section>
  )
}
