// Points of the hero constellation. Every claim must also be true elsewhere in the portfolio.

export type GroupId = 'ai' | 'sys' | 'web' | 'metal' | 'next'
export type Kind = 'skill' | 'work' | 'future'

export interface Group {
  pt: string
  en: string
  color: string
  /** Cluster centre, as a fraction of the drawing area */
  at: [number, number]
}

export interface Point {
  id: string
  group: GroupId
  kind: Kind
  pt: string
  en: string
  detailPt: string
  detailEn: string
}

export const GROUPS: Record<GroupId, Group> = {
  ai: { pt: 'IA & Dados', en: 'AI & Data', color: '#f2b705', at: [0.24, 0.23] },
  sys: { pt: 'Sistemas & ERP', en: 'Systems & ERP', color: '#d3d7da', at: [0.78, 0.23] },
  web: { pt: 'Backend & Web', en: 'Backend & Web', color: '#8fa6b5', at: [0.78, 0.8] },
  metal: { pt: 'CNC & CAD', en: 'CNC & CAD', color: '#c98d5e', at: [0.22, 0.8] },
  next: { pt: 'Por aprender', en: 'To learn', color: '#e8e6e1', at: [0.52, 0.54] },
}

const point = (
  id: string, group: GroupId, kind: Kind,
  pt: string, en: string, detailPt: string, detailEn: string,
): Point => ({ id, group, kind, pt, en, detailPt, detailEn })

export const POINTS: Point[] = [
  point('rag', 'ai', 'skill', 'RAG', 'RAG', 'A estudar e a praticar.', 'Studying and practising.'),
  point('agents', 'ai', 'skill', 'Agentes', 'Agents', 'A estudar e a praticar.', 'Studying and practising.'),
  point('emb', 'ai', 'skill', 'Embeddings', 'Embeddings', 'Pesquisa semântica e híbrida.', 'Semantic and hybrid search.'),
  point('py', 'ai', 'skill', 'Python', 'Python', 'A minha linguagem principal.', 'My main language.'),
  point('meight', 'ai', 'work', 'Meight', 'Meight', 'Estágio: pesquisa híbrida e embeddings.', 'Internship: hybrid search and embeddings.'),
  point('mise', 'ai', 'work', 'Mise', 'Mise', 'Sistema multi-agente de receitas com CrewAI.', 'Multi-agent recipe system with CrewAI.'),
  point('derma', 'ai', 'work', 'DermoScan', 'DermoScan', 'Classificador de lesões cutâneas.', 'Skin lesion classifier.'),
  point('bpmn', 'sys', 'skill', 'BPMN', 'BPMN', 'Modelação de processos.', 'Process modeling.'),
  point('erp', 'sys', 'skill', 'ERP', 'ERP', 'Fundamentos.', 'Fundamentals.'),
  point('optima', 'sys', 'work', 'Optima BPM', 'Optima BPM', 'Processos AS-IS e TO-BE.', 'AS-IS and TO-BE processes.'),
  point('bi', 'sys', 'work', 'Data Mart & BI', 'Data Mart & BI', 'Snowflake, ETL e Power BI.', 'Snowflake, ETL and Power BI.'),
  point('api', 'web', 'skill', 'FastAPI', 'FastAPI', 'APIs em Python.', 'APIs in Python.'),
  point('react', 'web', 'skill', 'React', 'React', 'Interfaces web.', 'Web interfaces.'),
  point('sql', 'web', 'skill', 'SQL', 'SQL', 'PostgreSQL, MySQL, SQL Server.', 'PostgreSQL, MySQL, SQL Server.'),
  point('cnc', 'metal', 'work', 'CNC', 'CNC', 'Programa em Python feito num estágio.', 'Python program written during an internship.'),
  point('cad', 'metal', 'skill', 'Fusion 360', 'Fusion 360', 'Modelação de peças.', 'Part modeling.'),
  point('embed', 'next', 'future', 'Embebidos', 'Embedded', 'Sem experiência ainda. Objetivo do mestrado.', 'No experience yet. A goal for the master’s.'),
  point('edge', 'next', 'future', 'Edge AI', 'Edge AI', 'Sem experiência ainda. Objetivo do mestrado.', 'No experience yet. A goal for the master’s.'),
]

export const LINKS: [string, string][] = [
  ['meight', 'emb'], ['meight', 'rag'], ['meight', 'py'],
  ['mise', 'agents'], ['mise', 'py'], ['mise', 'react'],
  ['derma', 'py'], ['cnc', 'py'], ['cnc', 'cad'],
  ['optima', 'bpmn'], ['optima', 'erp'],
  ['bi', 'sql'], ['bi', 'py'],
]

export const FUTURE_LINKS: [string, string][] = [['agents', 'edge'], ['edge', 'embed'], ['embed', 'cnc']]
