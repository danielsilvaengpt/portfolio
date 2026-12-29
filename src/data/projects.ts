export interface ProjectItem {
  id: string
  /** Short name and sentence for the scene; the full ones are for the page with everything */
  namePt: string
  nameEn: string
  leadPt: string
  leadEn: string
  titlePt: string
  titleEn: string
  descriptionPt: string
  descriptionEn: string
  tech: string
  techEn?: string
  period: string
  links: {
    labelPt: string
    labelEn: string
    url: string
  }[]
}

// In the order of the scenes in src/shadow/scenes.ts
export const PROJECTS: ProjectItem[] = [
  {
    id: 'mise-recipe-agents',
    namePt: 'Mise',
    nameEn: 'Mise',
    leadPt: 'Equipa de agentes de IA que cria receitas a partir do que existe mesmo na despensa e calcula os ingredientes em falta.',
    leadEn: 'A team of AI agents that writes recipes from what is really in the pantry and works out the missing ingredients.',
    titlePt: 'Mise — Receitas com IA & Equipa de Agentes',
    titleEn: 'Mise — AI Recipes & Agent Team',
    descriptionPt: 'Sistema multiagente que gera receitas a partir da despensa real do utilizador, calculando com rigor os ingredientes em falta. Desenvolvido com metodologia CDD (Context-Driven Development).',
    descriptionEn: 'Multi-agent system generating tailored recipes from actual pantry inventory with honest missing-item audit. Built via Context-Driven Development (CDD).',
    tech: 'CrewAI, React 19, TypeScript, Python',
    period: '2026',
    links: [
      { labelPt: 'Código', labelEn: 'Code', url: 'https://github.com/danielsilvaengpt/mise-recipe-agents' }
    ],
  },
  {
    id: 'bi-porto',
    namePt: 'BI Portuário',
    nameEn: 'Port BI',
    leadPt: 'Data Mart em esquema Snowflake, com pipeline ETL em Python e cinco dashboards Power BI. Trabalho de grupo.',
    leadEn: 'A Snowflake schema data mart, with an ETL pipeline in Python and five Power BI dashboards. Group project.',
    titlePt: 'Data Mart Snowflake & BI Portuário',
    titleEn: 'Snowflake Data Mart & Port BI',
    descriptionPt: 'Conceção de Data Mart em esquema Snowflake alimentado por pipeline ETL em Python, consolidando dados transacionais de MySQL e ficheiros em SQL Server com 5 dashboards Power BI. Trabalho de grupo da faculdade.',
    descriptionEn: 'Snowflake schema Data Mart powered by an automated Python ETL pipeline, consolidating operational MySQL and flat files into SQL Server with 5 Power BI dashboards. University group project.',
    tech: 'Python, SQL Server, Power BI, ETL',
    period: '2024',
    links: [
      { labelPt: 'Código', labelEn: 'Code', url: 'https://github.com/danielsilvaengpt/BI-FigueiradaFoz' }
    ],
  },
  {
    id: 'dermoscan',
    namePt: 'DermoScan AI',
    nameEn: 'DermoScan AI',
    leadPt: 'Classificador de lesões da pele com Transfer Learning sobre MobileNetV2, com 72% de precisão. Trabalho de grupo.',
    leadEn: 'A skin lesion classifier using transfer learning on MobileNetV2, with 72% accuracy. Group project.',
    titlePt: 'DermoScan AI — Classificador de patologias cutâneas',
    titleEn: 'DermoScan AI — Skin lesion classifier',
    descriptionPt: 'Classificador de lesões dermatológicas com Transfer Learning sobre MobileNetV2 e otimização por Random Search, atingindo 72% de precisão, com interface Streamlit. Trabalho de grupo da faculdade.',
    descriptionEn: 'Skin lesion classifier using MobileNetV2 Transfer Learning and Random Search optimization, achieving 72% accuracy on a Kaggle dataset, with a Streamlit interface. University group project.',
    tech: 'Python, MobileNetV2, Streamlit',
    period: '2024',
    links: [
      { labelPt: 'Código', labelEn: 'Code', url: 'https://github.com/danielsilvaengpt/skin-disease-classifier' },
      { labelPt: 'Demonstração', labelEn: 'Demo', url: 'https://dermoscanai.streamlit.app/' }
    ],
  },
  {
    id: 'cnc-controller',
    namePt: 'Máquina de pinos',
    nameEn: 'Pin machine',
    leadPt: 'Programa em Python que converte superfícies 3D na altura de cada pino e controla a máquina em tempo real.',
    leadEn: 'A Python program that turns 3D surfaces into the height of every pin and controls the machine in real time.',
    titlePt: 'Aplicação de controlo de máquinas CNC',
    titleEn: 'CNC machine control application',
    descriptionPt: 'Software desenvolvido de raiz para controlar uma máquina CNC de conformação 3D por matriz de pinos. Conversão de superfícies CAD/NCP via trigonometria euclidiana e controlo em tempo real.',
    descriptionEn: 'From-scratch CNC controller operating a 3D pin-array forming machine. Translates CAD/NCP surfaces via Euclidean geometry and coordinates real-time actuators.',
    tech: 'Python, Geometria Euclidiana, CNC',
    techEn: 'Python, Euclidean Geometry, CNC',
    period: '2024–2025',
    links: [
      { labelPt: 'Código', labelEn: 'Code', url: 'https://github.com/danielsilvaengpt/Python-CNC-Modelling-Controller' }
    ],
  },
  {
    id: 'bpm-optima',
    namePt: 'Processos Optima',
    nameEn: 'Optima processes',
    leadPt: 'Análise dos processos de uma empresa industrial, como são e como deviam ser, para preparar a integração de um ERP.',
    leadEn: 'An analysis of an industrial company’s processes, as they are and as they should be, to prepare for an ERP.',
    titlePt: 'Modelação de processos e sistemas de informação (Optima)',
    titleEn: 'Process and information systems modeling (Optima)',
    descriptionPt: 'Análise de processos organizacionais industriais AS-IS e TO-BE com notação BPMN e OML, definindo a base da arquitetura para a integração de sistemas ERP.',
    descriptionEn: 'Industrial business process analysis (AS-IS / TO-BE) using BPMN and OML, establishing structural models for enterprise ERP system integration.',
    tech: 'BPMN, OML, Análise de Sistemas, ERP',
    techEn: 'BPMN, OML, Systems Analysis, ERP',
    period: '2025/2026',
    links: [
      { labelPt: 'Código', labelEn: 'Code', url: 'https://github.com/danielsilvaengpt/Business-Process-Modeling' }
    ],
  },
]
