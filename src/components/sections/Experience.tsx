import React from 'react'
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
    <Section id="experiencia" title={lang === 'pt' ? 'Experiência e formação' : 'Experience and education'}>
      <ol className="space-y-10">
        {entries.map((item) => (
          <li key={item.titleEn} className="grid grid-cols-1 sm:grid-cols-[6.5rem_1fr] gap-1 sm:gap-4">
            <p className="text-sm text-text-tertiary sm:pt-0.5">{item.period}</p>
            <div>
              <h3 className="font-medium text-text-primary">{lang === 'pt' ? item.titlePt : item.titleEn}</h3>
              {item.descPt && (
                <p className="mt-1 leading-relaxed text-text-secondary">
                  {lang === 'pt' ? item.descPt : item.descEn}
                </p>
              )}
              {item.ids && (
                <details className="mt-2 text-sm text-text-secondary">
                  <summary className="cursor-pointer text-text-tertiary hover:text-text-primary">
                    {lang === 'pt' ? 'Ver o que fiz' : 'What I did'}
                  </summary>
                  <ul className="mt-3 list-disc pl-5 space-y-2 leading-relaxed marker:text-text-tertiary">
                    {EXPERIENCES.filter((e) => item.ids.includes(e.id))
                      .flatMap((e) => (lang === 'pt' ? e.tasksPt : e.tasksEn))
                      .map((task) => (
                        <li key={task}>{task}</li>
                      ))}
                  </ul>
                </details>
              )}
            </div>
          </li>
        ))}
      </ol>
    </Section>
  )
}
