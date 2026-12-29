export interface ExperienceItem {
  id: string
  rolePt: string
  roleEn: string
  company: string
  location: string
  periodPt: string
  periodEn: string
  typePt: string
  typeEn: string
  tasksPt: string[]
  tasksEn: string[]
  tags: string[]
}

export const EXPERIENCES: ExperienceItem[] = [
  {
    id: 'meight',
    rolePt: 'Engenheiro de IA (Estágio Curricular)',
    roleEn: 'AI Engineer (Curricular Internship)',
    company: 'Meight',
    location: 'Aveiro, Portugal',
    periodPt: 'Fev 2026 – Jun 2026',
    periodEn: 'Feb 2026 – Jun 2026',
    typePt: 'Estágio Curricular',
    typeEn: 'Curricular Internship',
    tasksPt: [
      'Fiz parte da equipa de dados no projeto de Pesquisa Híbrida, onde analisei a implementação existente e sugeri melhorias à recuperação de informação, em Python.',
      'Testei e comparei Keyword Search, Embeddings Search e Pesquisa Híbrida, e experimentei melhorias ao Flat Text usado para gerar os embeddings.',
      'Criei um projeto interno para simplificar o onboarding de novos clientes e organizar os processos específicos de cada um.',
    ],
    tasksEn: [
      'Joined the data team on the Hybrid Search project, where I analysed the existing implementation and suggested improvements to information retrieval, in Python.',
      'Tested and compared Keyword Search, Embeddings Search and Hybrid Search, and experimented with improvements to the Flat Text used to generate the embeddings.',
      'Built an internal project to simplify onboarding new clients and organise each client\'s specific processes.',
    ],
    tags: ['Python', 'Hybrid Search', 'Embeddings', 'Vector Retrieval', 'Data Engineering'],
  },
  {
    id: 'iws',
    rolePt: 'Desenvolvedor Web Full-Stack (Erasmus+)',
    roleEn: 'Full-Stack Web Developer (Erasmus+)',
    company: 'Internet Web Solutions',
    location: 'Málaga, Espanha 🇪🇸',
    periodPt: 'Abr 2023 – Mai 2023',
    periodEn: 'Apr 2023 – May 2023',
    typePt: 'Estágio Erasmus+',
    typeEn: 'Erasmus+ Internship',
    tasksPt: [
      'Desenvolvi sozinho a aplicação WaterWise, para calcular a pegada hídrica, em PHP e MySQL.',
      'Usei AJAX e jQuery para processar dados em tempo real.',
      'Tratei do layout responsivo e de animações em CSS3.',
    ],
    tasksEn: [
      'Built the WaterWise application on my own, to calculate water footprint, with PHP and MySQL.',
      'Used AJAX and jQuery to process data in real time.',
      'Handled the responsive layout and CSS3 animations.',
    ],
    tags: ['PHP', 'MySQL', 'AJAX', 'jQuery', 'CSS3', 'Responsive Design'],
  },
  {
    id: 'optima-sw',
    rolePt: 'Desenvolvedor de Software (Estágio Curricular)',
    roleEn: 'Software Developer (Curricular Internship)',
    company: 'OPTIMA – Equipamentos CNC',
    location: 'Aveiro, Portugal',
    periodPt: 'Abr 2023 – Jun 2023',
    periodEn: 'Apr 2023 – Jun 2023',
    typePt: 'Estágio Curricular',
    typeEn: 'Curricular Internship',
    tasksPt: [
      'Construí do zero um programa em Python para controlar uma máquina de modelação 3D por pinos, com trigonometria e geometria euclidiana.',
      'Fiz a interface gráfica e liguei o programa em tempo real ao controlador CNC, lendo ficheiros de log e NCP.',
      'Testei tudo diretamente na máquina.',
    ],
    tasksEn: [
      'Built from scratch a Python program to control a 3D pin-modelling machine, using trigonometry and Euclidean geometry.',
      'Built the graphical interface and connected the program in real time to the CNC controller, reading log and NCP files.',
      'Tested everything directly on the machine.',
    ],
    tags: ['Python', 'CNC Controller', 'Trigonometry', 'GUI', 'Euclidean Geometry'],
  },
  {
    id: 'optima-hw',
    rolePt: 'Técnico de IT & Hardware Industrial (Estágio Curricular)',
    roleEn: 'Industrial IT & Hardware Technician (Curricular Internship)',
    company: 'OPTIMA – Equipamentos CNC',
    location: 'Aveiro, Portugal',
    periodPt: 'Jun 2022 – Jul 2022',
    periodEn: 'Jun 2022 – Jul 2022',
    typePt: 'Estágio Curricular',
    typeEn: 'Curricular Internship',
    tasksPt: [
      'Configurei, calibrei e operei impressoras e scanners 3D (Calibry), e modelei peças em Fusion 360.',
      'Dei apoio técnico, incluindo a calibração de máquinas de corte a laser junto de clientes (LaserGRBL).',
    ],
    tasksEn: [
      'Set up, calibrated and operated 3D printers and scanners (Calibry), and modelled parts in Fusion 360.',
      'Gave technical support, including calibrating laser cutting machines at client sites (LaserGRBL).',
    ],
    tags: ['Fusion 360', 'LaserGRBL', '3D Scanning', 'Industrial Automation', 'Python'],
  },
]
