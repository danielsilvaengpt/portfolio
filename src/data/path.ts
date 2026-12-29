// Internships, studies and prizes, most recent first. Internship tasks come from experience.ts.
import { EXPERIENCES } from './experience'

type Text = { title: string; lead: string; points: string[] }
export interface Step {
  id: string
  period: string
  pt: Text
  en: Text
}

const tasks = (...ids: string[]) => {
  const found = EXPERIENCES.filter((e) => ids.includes(e.id))
  return { pt: found.flatMap((e) => e.tasksPt), en: found.flatMap((e) => e.tasksEn) }
}
const step = (id: string, period: string, pt: [string, string], en: [string, string], points: { pt: string[]; en: string[] }): Step => ({
  id, period,
  pt: { title: pt[0], lead: pt[1], points: points.pt },
  en: { title: en[0], lead: en[1], points: points.en },
})

export const PATH: Step[] = [
  step('meight', '2026',
    ['Meight', 'Estágio curricular em IA. Comparei pesquisa por palavras, por embeddings e híbrida.'],
    ['Meight', 'Curricular internship in AI. I compared keyword, embeddings and hybrid search.'],
    tasks('meight')),
  step('isec', '2023–2026',
    ['ISEC', 'Licenciatura em Engenharia Informática, ramo de Sistemas de Informação.'],
    ['ISEC', 'BSc in Computer Engineering, Information Systems branch.'],
    {
      pt: ['Formação em arquitetura de bases de dados, modelação analítica, inteligência artificial e engenharia de software, em Coimbra.'],
      en: ['Database architecture, analytical modelling, artificial intelligence and software engineering, in Coimbra.'],
    }),
  step('iws', '2023',
    ['Internet Web Solutions', 'Estágio Erasmus+ em Málaga. Desenvolvi sozinho a aplicação WaterWise.'],
    ['Internet Web Solutions', 'Erasmus+ internship in Málaga. I built the WaterWise application on my own.'],
    tasks('iws')),
  step('worldskills', '2023',
    ['WorldSkills Portugal', 'Medalha de Excelência em Desenvolvimento de Aplicações Móveis.'],
    ['WorldSkills Portugal', 'Medal of Excellence in Mobile Application Development.'],
    { pt: ['Campeonato Nacional das Profissões de 2023.'], en: ['The 2023 national skills competition.'] }),
  step('serafim', '2020–2023',
    ['Escola Dr. Serafim Leite', 'Técnico de Gestão e Programação de Sistemas Informáticos.'],
    ['Dr. Serafim Leite School', 'Technical Diploma in IT Systems Management and Programming.'],
    { pt: ['Ensino secundário profissional, em São João da Madeira.'], en: ['Vocational secondary education, in São João da Madeira.'] }),
  step('optima', '2021–2022',
    ['OPTIMA', 'Dois estágios: um programa em Python para uma máquina, e impressão e digitalização 3D.'],
    ['OPTIMA', 'Two internships: a Python program for a machine, and 3D printing and scanning.'],
    tasks('optima-sw', 'optima-hw')),
]
