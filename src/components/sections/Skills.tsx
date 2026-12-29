import React from 'react'
import { InView } from '../ui/InView'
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
    <Section
      id="competencias"
      title={lang === 'pt' ? 'Competências' : 'Skills'}
      intro={lang === 'pt' ? 'O que uso e o que estou a aprender, em estágios e projetos.' : 'What I use and what I am learning, across internships and projects.'}
    >
      <dl className="border-t border-border-subtle">
        {skillCategories.map((cat) => (
          <div key={cat.id} className="row grid grid-cols-1 sm:grid-cols-3 gap-4 py-8">
            <dt className="text-lg font-medium text-text-primary">{lang === 'pt' ? cat.titlePt : cat.titleEn}</dt>
            <dd className="sm:col-span-2">
              <InView className="flex flex-wrap gap-x-6 gap-y-3">
              {((lang === 'pt' && cat.skillsPt) || cat.skills).map((skill, i) => (
                <span key={skill} style={{ animationDelay: `${i * 60}ms` }} className="pop text-base text-text-secondary hover:text-brand-accent transition-colors">
                  {skill}
                </span>
              ))}
              </InView>
            </dd>
          </div>
        ))}
      </dl>
    </Section>
  )
}
