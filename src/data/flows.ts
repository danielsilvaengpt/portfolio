// How each project works, stage by stage. Only what its description already states.

export interface Stage {
  pt: string
  en: string
}

const stage = (pt: string, en: string = pt): Stage => ({ pt, en })

export const FLOWS: Record<string, Stage[]> = {
  'mise-recipe-agents': [
    stage('Despensa', 'Pantry'),
    stage('Agentes CrewAI', 'CrewAI agents'),
    stage('Receita + faltas', 'Recipe + missing'),
  ],
  'cnc-controller': [
    stage('Superfície CAD/NCP', 'CAD/NCP surface'),
    stage('Trigonometria', 'Trigonometry'),
    stage('Matriz de pinos', 'Pin array'),
  ],
  'bpm-optima': [stage('AS-IS'), stage('BPMN + OML'), stage('TO-BE'), stage('ERP')],
  'bi-porto': [
    stage('MySQL + ficheiros', 'MySQL + files'),
    stage('ETL Python'),
    stage('SQL Server'),
    stage('5 dashboards'),
  ],
  dermoscan: [stage('Imagem', 'Image'), stage('MobileNetV2'), stage('Classe', 'Class')],
}
