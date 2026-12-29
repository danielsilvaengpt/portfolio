import React from 'react'
import { ScrollLine } from '../ui/ScrollLine'
import { Section } from '../ui/Section'
import { useI18n } from '../../hooks/useI18n'
import { EXPERIENCES } from '../../data/experience'

export const Experience: React.FC = () => {
  const { lang } = useI18n()

  const entries = [
    {
      period: '2026',
      titlePt: 'Estágio Curricular — Meight',
      titleEn: 'Curricular Internship — Meight',
      ids: ['meight'],
    },
    {
      period: '2023–2026',
      titlePt: 'Licenciatura em Engenharia Informática — ISEC',
      titleEn: 'BSc in Computer Engineering — ISEC',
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
      ids: ['iws'],
    },
    {
      period: '2021–2022',
      titlePt: 'Estágios Profissionais — OPTIMA',
      titleEn: 'Professional Internships — OPTIMA',
      ids: ['optima-sw', 'optima-hw'],
    },
    {
      period: '2020–2023',
      titlePt: 'Técnico de Gestão e Programação de Sistemas Informáticos',
      titleEn: 'Technical Diploma in IT Systems Management and Programming',
      descPt: 'Escola Secundária Dr. Serafim Leite, São João da Madeira.',
      descEn: 'Dr. Serafim Leite Secondary School, São João da Madeira.',
    },
  ]

  return (
    <Section
      id="experiencia"
      title={lang === 'pt' ? 'Experiência & Formação' : 'Experience & Education'}
      intro={lang === 'pt' ? 'Quatro estágios, a formação em informática e uma Medalha de Excelência no WorldSkills Portugal.' : 'Four internships, my studies in computing and a Medal of Excellence at WorldSkills Portugal.'}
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
            {item.descPt && (
              <p className="text-base leading-relaxed text-text-secondary max-w-[62ch]">
                {lang === 'pt' ? item.descPt : item.descEn}
              </p>
            )}
            {item.ids && (
              <ul className="mt-3 list-disc pl-5 space-y-2 text-sm leading-relaxed text-text-secondary marker:text-text-tertiary max-w-[62ch]">
                {EXPERIENCES.filter((e) => item.ids.includes(e.id))
                  .flatMap((e) => (lang === 'pt' ? e.tasksPt : e.tasksEn))
                  .map((task) => (
                    <li key={task}>{task}</li>
                  ))}
              </ul>
            )}
          </li>
        ))}
      </ol>
    </Section>
  )
}
