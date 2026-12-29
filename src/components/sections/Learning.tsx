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
    <Section id="aprender" title={pt ? 'Para onde vou' : 'Where I am heading'}>
      <InView>
        <ol className="grid md:grid-cols-3 gap-12 md:gap-10">
          {STEPS.map((step, i) => (
            <li key={step.titleEn} className="fade" style={{ '--i': i * 2 } as React.CSSProperties}>
              <p className="text-text-tertiary mb-4">{pt ? step.whenPt : step.whenEn}</p>
              <h3 className="text-2xl font-medium tracking-tight leading-tight mb-4">{pt ? step.titlePt : step.titleEn}</h3>
              <p className="text-lg leading-relaxed text-text-secondary">{pt ? step.descPt : step.descEn}</p>
            </li>
          ))}
        </ol>
      </InView>
    </Section>
  )
}
