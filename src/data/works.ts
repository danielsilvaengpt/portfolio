// Projects, internships and education as one list, so it can be ordered by meaning.
import { PROJECTS } from './projects.ts'
import { EXPERIENCES } from './experience.ts'

export type Kind = 'project' | 'work' | 'study'

export interface Work {
  id: string
  kind: Kind
  period: string
  pt: { title: string; text?: string; points?: string[]; tech?: string }
  en: { title: string; text?: string; points?: string[]; tech?: string }
  links: { labelPt: string; labelEn: string; url: string }[]
}

const tasks = (...ids: string[]) => {
  const found = EXPERIENCES.filter((e) => ids.includes(e.id))
  return { pt: found.flatMap((e) => e.tasksPt), en: found.flatMap((e) => e.tasksEn) }
}
const work = (id: string, period: string, pt: string, en: string, ...from: string[]): Work => {
  const t = tasks(...from)
  return { id, kind: 'work', period, pt: { title: pt, points: t.pt }, en: { title: en, points: t.en }, links: [] }
}
const study = (id: string, period: string, pt: [string, string], en: [string, string]): Work => ({
  id, kind: 'study', period, pt: { title: pt[0], text: pt[1] }, en: { title: en[0], text: en[1] }, links: [],
})

export const WORKS: Work[] = [
  ...PROJECTS.map((p): Work => ({
    id: p.id,
    kind: 'project',
    period: p.period,
    pt: { title: p.titlePt, text: p.descriptionPt, tech: p.tech },
    en: { title: p.titleEn, text: p.descriptionEn, tech: p.techEn ?? p.tech },
    links: p.links,
  })),
  work('meight', '2026', 'Estágio Curricular — Meight', 'Curricular Internship — Meight', 'meight'),
  work('iws', '2023', 'Estágio Erasmus+ — IWS, Málaga', 'Erasmus+ Internship — IWS, Málaga', 'iws'),
  work('optima', '2021–2022', 'Estágios Profissionais — OPTIMA', 'Professional Internships — OPTIMA', 'optima-sw', 'optima-hw'),
  study(
    'isec', '2023–2026',
    ['Licenciatura em Engenharia Informática — ISEC', 'Ramo de Sistemas de Informação. Formação em arquitetura de bases de dados, modelação analítica, inteligência artificial e engenharia de software.'],
    ['BSc in Computer Engineering — ISEC', 'Information Systems branch. Database architecture, analytical modelling, artificial intelligence and software engineering.'],
  ),
  study(
    'worldskills', '2023',
    ['Medalha de Excelência — WorldSkills Portugal', 'Desenvolvimento de Aplicações Móveis, no Campeonato Nacional das Profissões de 2023.'],
    ['Medal of Excellence — WorldSkills Portugal', 'Mobile Application Development, at the 2023 national skills competition.'],
  ),
  study(
    'serafim', '2020–2023',
    ['Técnico de Gestão e Programação de Sistemas Informáticos', 'Escola Secundária Dr. Serafim Leite, São João da Madeira.'],
    ['Technical Diploma in IT Systems Management and Programming', 'Dr. Serafim Leite Secondary School, São João da Madeira.'],
  ),
]
