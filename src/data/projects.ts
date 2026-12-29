export interface ProjectItem {
  id: string
  /** lead: the result. how: what is behind it. note: where the picture comes from */
  namePt: string
  nameEn: string
  leadPt: string
  leadEn: string
  howPt: string
  howEn: string
  notePt: string
  noteEn: string
  tech: string
  techEn?: string
  period: string
  links: {
    labelPt: string
    labelEn: string
    url: string
  }[]
}

export const PROJECTS: ProjectItem[] = [
  {
    id: 'mise-recipe-agents',
    namePt: 'Mise',
    nameEn: 'Mise',
    leadPt: 'Pede-se um jantar e recebe-se uma receita feita com o que existe mesmo na despensa, com a lista do que falta.',
    leadEn: 'Ask for a dinner and get a recipe made with what is really in the pantry, and a list of what is missing.',
    howPt: 'Três agentes em CrewAI trabalham em sequência. Um cria o prato, outro escreve a receita e o último só a deixa passar se for segura e coerente.',
    howEn: 'Three CrewAI agents work in sequence. One creates the dish, one writes the recipe, and the last only lets it through if it is safe and consistent.',
    notePt: 'Página do Mise, com a receita de exemplo.',
    noteEn: 'The Mise page, with its sample recipe.',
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
    leadPt: 'Cinco dashboards em Power BI para acompanhar viagens, carga e receita do porto da Figueira da Foz. Trabalho de grupo.',
    leadEn: 'Five Power BI dashboards to follow trips, cargo and revenue at the port of Figueira da Foz. Group project.',
    howPt: 'Um pipeline ETL em Python junta dados de MySQL e de ficheiros CSV num Data Mart em floco de neve, com oito tabelas em SQL Server.',
    howEn: 'A Python ETL pipeline brings MySQL and CSV data together in a snowflake data mart with eight SQL Server tables.',
    notePt: 'Um dos cinco dashboards, com dados simulados.',
    noteEn: 'One of the five dashboards, with simulated data.',
    tech: 'Python, SQL Server, Power BI, ETL',
    period: '2025/2026',
    links: [
      { labelPt: 'Código', labelEn: 'Code', url: 'https://github.com/danielsilvaengpt/An-lise-Dados-Portu-rio' }
    ],
  },
  {
    id: 'dermoscan',
    namePt: 'DermoScan AI',
    nameEn: 'DermoScan AI',
    leadPt: 'Uma aplicação que recebe a fotografia de uma lesão da pele e a classifica em cinco categorias, com 72% de precisão. Trabalho de grupo.',
    leadEn: 'An application that takes a photograph of a skin lesion and sorts it into five categories, with 72% accuracy. Group project.',
    howPt: 'Transfer Learning sobre a MobileNetV2. À esquerda está o que uma das primeiras camadas da rede vê nesta mesma imagem.',
    howEn: 'Transfer learning on MobileNetV2. On the left is what one of the first layers of the network sees in this same picture.',
    notePt: 'A aplicação a correr com o modelo treinado. A imagem da pele foi gerada por computador. É um trabalho académico, não serve para diagnóstico.',
    noteEn: 'The application running the trained model. The skin picture is computer generated. This is coursework, not a diagnostic tool.',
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
    leadPt: 'Uma máquina com uma cama de pinos que sobem e descem até formarem uma superfície 3D. Fiz o programa que a controla, num estágio na OPTIMA.',
    leadEn: 'A machine with a bed of pins that rise and fall until they form a 3D surface. I wrote the program that controls it, during an internship at OPTIMA.',
    howPt: 'O programa, em Python, lê o modelo 3D, calcula a posição e a altura de cada pino e comunica com a máquina em tempo real.',
    howEn: 'The program, in Python, reads the 3D model, works out the position and height of each pin, and talks to the machine in real time.',
    notePt: 'Desenho feito para este site, com o cálculo usado no programa.',
    noteEn: 'Drawn for this site with the calculation used in the program.',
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
    leadPt: 'Uma aplicação em OutSystems que calcula o preço dos orçamentos de um fabricante de máquinas, antes feitos com estimativas manuais.',
    leadEn: 'An OutSystems application that works out quotes for a machine manufacturer, which used to rely on manual estimates.',
    howPt: 'Antes da aplicação veio a análise: entrevistas, o processo como era e como devia ser, em BPMN, e os requisitos.',
    howEn: 'The analysis came before the application: interviews, the process as it was and as it should be, in BPMN, and the requirements.',
    notePt: 'Aplicação construída para o projeto, com dados de teste.',
    noteEn: 'The application built for the project, with test data.',
    tech: 'BPMN, OutSystems, Análise de Sistemas',
    techEn: 'BPMN, OutSystems, Systems Analysis',
    period: '2025/2026',
    links: [
      { labelPt: 'Código', labelEn: 'Code', url: 'https://github.com/danielsilvaengpt/Business-Process-Modeling' }
    ],
  },
]
