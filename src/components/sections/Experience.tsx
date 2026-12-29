import React, { useId, useState } from 'react'
import { useInView } from 'react-intersection-observer'
import { Odometer } from '../ui/Odometer'
import { Section } from '../ui/Section'
import { useI18n } from '../../hooks/useI18n'
import { EXPERIENCES } from '../../data/experience'

const Entry: React.FC<{ active: boolean; onReach: () => void; children: React.ReactNode }> = ({ active, onReach, children }) => {
  const { ref } = useInView({ rootMargin: '-45% 0px -54% 0px', onChange: (inView) => inView && onReach() })
  return (
    <li
      ref={ref}
      className={`py-10 sm:py-14 border-t border-border-subtle transition-opacity duration-700 ${active ? '' : 'lg:opacity-60'} hover:opacity-100 focus-within:opacity-100`}
    >
      {children}
    </li>
  )
}

const Tasks: React.FC<{ label: string; tasks: string[] }> = ({ label, tasks }) => {
  const [open, setOpen] = useState(false)
  const id = useId()
  return (
    <>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen(!open)}
        className="mt-3 py-2 inline-flex items-center gap-3 text-text-secondary hover:text-text-primary transition-colors"
      >
        {label}
        <svg viewBox="0 0 12 12" className={`w-3 h-3 transition-transform duration-500 ${open ? 'rotate-45' : ''}`} stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
          <path d="M6 0v12M0 6h12" />
        </svg>
      </button>
      <div id={id} className="details-body" data-open={open}>
        <ul className="overflow-hidden min-h-0 text-base sm:text-lg leading-relaxed text-text-secondary max-w-[58ch]">
          {tasks.map((task) => (
            <li key={task} className="pt-4">{task}</li>
          ))}
        </ul>
      </div>
    </>
  )
}

export const Experience: React.FC = () => {
  const { lang } = useI18n()
  const pt = lang === 'pt'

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

  const [current, setCurrent] = useState(0)

  return (
    <Section id="experiencia" stage="quiet" title={pt ? 'Experiência e formação' : 'Experience and education'}>
      <div className="lg:grid lg:grid-cols-[5fr_7fr] lg:gap-12">
        {/* Wide screens: one large period that rolls as the entries pass */}
        <div aria-hidden="true" className="hidden lg:block">
          <p className="sticky top-[40vh] wide text-[clamp(3rem,5vw,4.6rem)] font-medium tracking-tight">
            <Odometer value={entries[current].period} />
          </p>
        </div>
        <ol>
          {entries.map((item, i) => (
            <Entry key={item.titleEn} active={i === current} onReach={() => setCurrent(i)}>
              <p className="lg:sr-only text-text-tertiary mb-2 tabular-nums">{item.period}</p>
              <h3 className="text-2xl sm:text-3xl font-medium tracking-tight leading-tight">{pt ? item.titlePt : item.titleEn}</h3>
              {item.descPt && (
                <p className="mt-3 text-lg leading-relaxed text-text-secondary max-w-[56ch]">{pt ? item.descPt : item.descEn}</p>
              )}
              {item.ids && (
                <Tasks
                  label={pt ? 'Ver o que fiz' : 'What I did'}
                  tasks={EXPERIENCES.filter((e) => item.ids.includes(e.id)).flatMap((e) => (pt ? e.tasksPt : e.tasksEn))}
                />
              )}
            </Entry>
          ))}
        </ol>
      </div>
    </Section>
  )
}
