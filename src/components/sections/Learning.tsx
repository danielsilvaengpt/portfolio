import React from 'react'
import { InView } from '../ui/InView'
import { Section } from '../ui/Section'
import { useI18n } from '../../hooks/useI18n'

const STEPS = [
  {
    whenPt: 'Agora',
    whenEn: 'Now',
    titlePt: 'RAG & Agentes de IA',
    titleEn: 'RAG & AI Agents',
    descPt: 'A estudar e a praticar: recuperação de informação, pesquisa híbrida e agentes que usam ferramentas.',
    descEn: 'Studying and practising: information retrieval, hybrid search and tool-using agents.',
  },
  {
    whenPt: 'Em 2027',
    whenEn: 'In 2027',
    titlePt: 'Mestrado com foco em IA',
    titleEn: 'Master’s focused on AI',
    descPt: 'Pretendo candidatar-me ao MEIC, na FEUP, e trabalhar durante o mestrado.',
    descEn: 'I plan to apply to MEIC at FEUP and keep working during the degree.',
  },
  {
    whenPt: 'Quero aprender',
    whenEn: 'Want to learn',
    titlePt: 'Sistemas Embebidos & Edge AI',
    titleEn: 'Embedded Systems & Edge AI',
    descPt: 'Ainda não tenho experiência nestas áreas. Quero começar a aprendê-las no mestrado.',
    descEn: 'I have no experience in these areas yet. I want to start learning them in the master’s.',
  },
]

export const Learning: React.FC = () => {
  const { lang } = useI18n()
  const pt = lang === 'pt'

  return (
    <Section
      id="aprender"
      title={pt ? 'Para onde vou' : 'Where I am heading'}
      intro={
        pt
          ? 'O que já estou a fazer, o que planeio e o que ainda não sei.'
          : 'What I am doing, what I plan, and what I do not know yet.'
      }
    >
      <InView>
      <ol className="grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-6">
        {STEPS.map((step, i) => (
          // Solid line for what is under way, dashed for what has not started
          <li
            key={step.titleEn}
            style={{ '--i': i } as React.CSSProperties}
            className={`step pt-6 ${i === 0 ? 'step-now' : ''}`}
          >
            <p className={`text-xs mb-3 ${i === 0 ? 'text-brand-accent' : 'text-text-tertiary'}`}>
              {pt ? step.whenPt : step.whenEn}
            </p>
            <h3 className="text-xl font-medium tracking-tight text-text-primary mb-3">
              {pt ? step.titlePt : step.titleEn}
            </h3>
            <p className="text-sm leading-relaxed text-text-secondary">{pt ? step.descPt : step.descEn}</p>
          </li>
        ))}
      </ol>
      </InView>
    </Section>
  )
}
