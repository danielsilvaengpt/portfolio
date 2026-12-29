// Each skill in Portuguese and in English
export interface SkillGroup {
  pt: string
  en: string
  skills: [pt: string, en: string][]
}

export const SKILL_GROUPS: SkillGroup[] = [
  {
    pt: 'Linguagens',
    en: 'Languages',
    skills: [
      ['Python', 'Python'],
      ['SQL', 'SQL'],
      ['PL/SQL', 'PL/SQL'],
      ['Java', 'Java'],
      ['C++', 'C++'],
      ['C', 'C'],
      ['PHP', 'PHP'],
      ['TypeScript', 'TypeScript'],
    ],
  },
  {
    pt: 'IA e dados',
    en: 'AI and data',
    skills: [
      ['Agentes de IA', 'AI agents'],
      ['RAG', 'RAG'],
      ['Embeddings', 'Embeddings'],
      ['Machine Learning', 'Machine Learning'],
      ['Deep Learning', 'Deep Learning'],
      ['PostgreSQL', 'PostgreSQL'],
      ['pgvector', 'pgvector'],
      ['Pipelines ETL', 'ETL pipelines'],
      ['Power BI', 'Power BI'],
    ],
  },
  {
    pt: 'Sistemas e processos',
    en: 'Systems and processes',
    skills: [
      ['BPMN 2.0', 'BPMN 2.0'],
      ['OML / UML', 'OML / UML'],
      ['Modelação de processos', 'Process modeling'],
      ['Fundamentos de ERP', 'ERP foundations'],
      ['Eng. de requisitos', 'Requirements eng.'],
    ],
  },
  {
    pt: 'Backend e web',
    en: 'Backend and web',
    skills: [
      ['FastAPI', 'FastAPI'],
      ['React', 'React'],
      ['REST APIs', 'REST APIs'],
      ['MySQL', 'MySQL'],
      ['Streamlit', 'Streamlit'],
    ],
  },
  {
    pt: 'Ferramentas',
    en: 'Tools',
    skills: [
      ['Git e GitHub', 'Git and GitHub'],
      ['Linux', 'Linux'],
      ['Noções de Docker', 'Docker basics'],
      ['Fusion 360', 'Fusion 360'],
    ],
  },
]
