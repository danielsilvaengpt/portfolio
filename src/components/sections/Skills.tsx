import React from 'react'
import { Section } from '../ui/Section'
import { useI18n } from '../../hooks/useI18n'

export const Skills: React.FC = () => {
  const { lang } = useI18n()

  const skillCategories = [
    {
      id: 'languages',
      titlePt: 'Linguagens',
      titleEn: 'Languages',
      skills: ['Python', 'SQL', 'PL/SQL', 'Java', 'C++', 'C', 'PHP', 'TypeScript'],
    },
    {
      id: 'data-ai',
      titlePt: 'IA & Engenharia de Dados',
      titleEn: 'AI & Data Engineering',
      skillsPt: ['Machine Learning', 'Deep Learning (Transfer Learning)', 'Arquiteturas RAG', 'Embeddings', 'PostgreSQL', 'pgvector', 'Pipelines ETL', 'Power BI'],
      skills: ['Machine Learning', 'Deep Learning (Transfer Learning)', 'RAG Architectures', 'Embeddings', 'PostgreSQL', 'pgvector', 'ETL Pipelines', 'Power BI'],
    },
    {
      id: 'erp-is',
      titlePt: 'Sistemas & Processos (ERP)',
      titleEn: 'Systems & Processes (ERP)',
      skillsPt: ['BPMN 2.0', 'OML / UML', 'Modelação de Processos', 'Fundamentos de ERP', 'Engenharia de Requisitos'],
      skills: ['BPMN 2.0', 'OML / UML', 'Process Modeling', 'ERP Foundations', 'Requirements Engineering'],
    },
    {
      id: 'backend',
      titlePt: 'Backend & Desenvolvimento Web',
      titleEn: 'Backend & Web Systems',
      skills: ['FastAPI', 'React 19', 'REST APIs', 'MySQL', 'Streamlit'],
    },
    {
      id: 'tools',
      titlePt: 'Ferramentas & Fluxo de Trabalho',
      titleEn: 'DevOps & Tooling',
      skillsPt: ['Git & GitHub', 'Linha de comandos Linux', 'Noções de Docker', 'CAD (Fusion 360)', 'Interfaces CNC'],
      skills: ['Git & GitHub', 'Linux Shell', 'Docker Basics', 'CAD (Fusion 360)', 'CNC Interfaces'],
    },
  ]

  return (
    <Section id="competencias" title={lang === 'pt' ? 'Competências' : 'Skills'}>
      <dl className="space-y-6">
        {skillCategories.map((cat) => (
          <div key={cat.id} className="grid grid-cols-1 sm:grid-cols-[10rem_1fr] gap-1 sm:gap-4">
            <dt className="text-sm font-medium text-text-primary">{lang === 'pt' ? cat.titlePt : cat.titleEn}</dt>
            <dd className="text-sm leading-relaxed text-text-secondary">
              {((lang === 'pt' && cat.skillsPt) || cat.skills).join(' · ')}
            </dd>
          </div>
        ))}
      </dl>
    </Section>
  )
}
