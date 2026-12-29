// The skills shown on the page. `used` lists only places where the page itself says the skill was used.

export interface Skill {
  id: string
  pt: string
  en: string
  /** English phrase given to the embedding model */
  text: string
  used: string[]
}
export interface SkillGroup {
  pt: string
  en: string
  skills: Skill[]
}

const s = (id: string, pt: string, en: string, text: string, used: string[] = []): Skill => ({ id, pt, en, text, used })

export const SKILL_GROUPS: SkillGroup[] = [
  {
    pt: 'Linguagens',
    en: 'Languages',
    skills: [
      s('python', 'Python', 'Python', 'Python programming', ['meight', 'mise-recipe-agents', 'cnc-controller', 'bi-porto', 'dermoscan', 'optima']),
      s('sql', 'SQL', 'SQL', 'SQL database queries', ['bi-porto', 'iws']),
      s('plsql', 'PL/SQL', 'PL/SQL', 'Oracle PL/SQL stored procedures in a database'),
      s('java', 'Java', 'Java', 'Java programming language, software development'),
      s('cpp', 'C++', 'C++', 'C++ programming language'),
      s('c', 'C', 'C', 'C programming language'),
      s('php', 'PHP', 'PHP', 'PHP web development', ['iws']),
      s('ts', 'TypeScript', 'TypeScript', 'TypeScript for web interfaces', ['mise-recipe-agents']),
    ],
  },
  {
    pt: 'IA e dados',
    en: 'AI and data',
    skills: [
      s('agents', 'Agentes de IA', 'AI agents', 'multi-agent AI systems', ['mise-recipe-agents']),
      s('rag', 'RAG', 'RAG', 'retrieval-augmented generation, information retrieval for language models'),
      s('embeddings', 'Embeddings', 'Embeddings', 'embeddings search, semantic vector search', ['meight']),
      s('ml', 'Machine Learning', 'Machine Learning', 'machine learning classifier', ['dermoscan']),
      s('dl', 'Deep Learning', 'Deep Learning', 'deep learning, transfer learning for images', ['dermoscan']),
      s('postgres', 'PostgreSQL', 'PostgreSQL', 'PostgreSQL relational database'),
      s('pgvector', 'pgvector', 'pgvector', 'pgvector, storing embeddings vectors in a database'),
      s('etl', 'Pipelines ETL', 'ETL pipelines', 'ETL data pipeline', ['bi-porto']),
      s('powerbi', 'Power BI', 'Power BI', 'Power BI dashboards and business intelligence', ['bi-porto']),
    ],
  },
  {
    pt: 'Sistemas e processos',
    en: 'Systems and processes',
    skills: [
      s('bpmn', 'BPMN 2.0', 'BPMN 2.0', 'BPMN business process diagrams', ['bpm-optima']),
      s('uml', 'OML / UML', 'OML / UML', 'UML and OML modelling of information systems', ['bpm-optima']),
      s('process', 'Modelação de processos', 'Process modeling', 'business process modeling and analysis', ['bpm-optima']),
      s('erp', 'Fundamentos de ERP', 'ERP foundations', 'enterprise resource planning ERP systems', ['bpm-optima']),
      s('requirements', 'Eng. de requisitos', 'Requirements eng.', 'requirements engineering for information systems'),
    ],
  },
  {
    pt: 'Backend e web',
    en: 'Backend and web',
    skills: [
      s('fastapi', 'FastAPI', 'FastAPI', 'FastAPI Python backend web API'),
      s('react', 'React', 'React', 'React web interface', ['mise-recipe-agents']),
      s('rest', 'REST APIs', 'REST APIs', 'REST API web services'),
      s('mysql', 'MySQL', 'MySQL', 'MySQL database', ['bi-porto', 'iws']),
      s('streamlit', 'Streamlit', 'Streamlit', 'Streamlit data app interface', ['dermoscan']),
    ],
  },
  {
    pt: 'Ferramentas',
    en: 'Tools',
    skills: [
      s('git', 'Git e GitHub', 'Git and GitHub', 'Git version control and GitHub repositories'),
      s('linux', 'Linux', 'Linux', 'Linux command line shell'),
      s('docker', 'Noções de Docker', 'Docker basics', 'Docker containers'),
      s('fusion', 'Fusion 360', 'Fusion 360', 'Fusion 360 CAD 3D modelling of parts', ['optima']),
    ],
  },
]

export const SKILLS = SKILL_GROUPS.flatMap((g) => g.skills)
