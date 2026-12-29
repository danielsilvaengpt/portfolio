import { useI18n } from '../hooks/useI18n'
import { PROJECTS } from '../data/projects'
import { EMAIL, GITHUB, LINKEDIN, SOURCE, cv } from '../data/contact'

const External = ({ href, children }: { href: string; children: React.ReactNode }) => (
  <a href={href} target="_blank" rel="noreferrer" className="link">{children}</a>
)

export function Opening({ onGo }: { onGo: (id: string) => void }) {
  const { lang } = useI18n()
  const pt = lang === 'pt'
  return (
    <section id="inicio" data-scene data-lamp className="scene h-[150svh]">
      <h1 className="sr-only">Daniel Silva</h1>
      <div className="frame">
        <p data-opening className="caption bottom text-2xl lg:text-3xl leading-tight tracking-tight pointer-events-none">
          {pt ? <>Há coisas que só fazem sentido<br />com a luz certa.</> : <>Some things only make sense<br />in the right light.</>}
        </p>
        <div data-caption className="caption bottom flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <p className="text-[2rem] leading-[1.12] tracking-tight font-medium text-balance">
              {pt ? 'Da programação aos agentes.' : 'From programming to agents.'}
            </p>
            <p className="mt-2 text-soft">
              {pt
                ? 'Engenheiro informático júnior, focado em IA, RAG e agentes. Aveiro.'
                : 'Junior computer engineer, focused on AI, RAG and agents. Aveiro, Portugal.'}
            </p>
            <p className="mt-2 text-soft hint">{pt ? 'Arrasta para mover a luz.' : 'Drag to move the light.'}</p>
          </div>
          <div className="flex items-center gap-7">
            <a href={cv(lang)} target="_blank" rel="noreferrer" className="button">{pt ? 'Descarregar CV' : 'Download CV'}</a>
            <a href="#projetos" onClick={(e) => { e.preventDefault(); onGo(PROJECTS[0].id) }} className="link">
              {pt ? 'Ver projetos' : 'See projects'}
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}

export function Projects({ scene, onGo }: { scene: number; onGo: (id: string) => void }) {
  const { lang } = useI18n()
  const pt = lang === 'pt'
  return (
    <div id="projetos">
      {PROJECTS.map((p) => (
        <section key={p.id} id={p.id} data-scene data-lamp className="scene h-[165svh]">
          <div className="frame">
            <div data-caption className="caption above-rail grid lg:grid-cols-[5fr_5fr_3fr] gap-3 lg:gap-12 items-start">
              <h2 className="title text-[2.7rem] lg:text-[3.3rem] lg:-mt-1">{pt ? p.namePt : p.nameEn}</h2>
              <p className="lg:text-[1.17rem] leading-snug max-w-[27em]">{pt ? p.leadPt : p.leadEn}</p>
              <div className="text-soft leading-snug">
                <p>{pt ? p.tech : (p.techEn ?? p.tech)}</p>
                <p>{p.period}</p>
                <p className="mt-2 flex gap-6">
                  {p.links.map((l) => <External key={l.url} href={l.url}>{pt ? l.labelPt : l.labelEn}</External>)}
                </p>
              </div>
            </div>
          </div>
        </section>
      ))}

      {/* The lamp, on its way from project to project */}
      <nav data-rail className="rail" aria-label={pt ? 'Projetos' : 'Projects'}>
        <span className="rail-track" aria-hidden="true"><span data-marker className="rail-marker"><i /></span></span>
        {PROJECTS.map((p, i) => (
          <a
            key={p.id}
            href={`#${p.id}`}
            onClick={(e) => { e.preventDefault(); onGo(p.id) }}
            aria-current={scene === i + 1 ? 'true' : undefined}
            aria-label={pt ? p.namePt : p.nameEn}
          >
            <span className="hidden lg:inline">{pt ? p.namePt : p.nameEn}</span>
          </a>
        ))}
      </nav>
    </div>
  )
}

export function Contact() {
  const { lang } = useI18n()
  const pt = lang === 'pt'
  return (
    <section id="contacto" data-scene data-lamp className="scene h-[115svh]">
      <div className="frame">
        <div data-caption className="caption bottom grid lg:grid-cols-[7fr_5fr] gap-5 lg:gap-12 items-end">
          <h2 className="sr-only">{pt ? 'Contacto' : 'Contact'}</h2>
          <a href={`mailto:${EMAIL}`} className="title text-[clamp(1.1rem,5.7vw,2.75rem)] justify-self-start hover:underline underline-offset-8 decoration-1">{EMAIL}</a>
          <div>
            <p className="leading-snug max-w-[30em]">
              {pt
                ? 'Procuro uma oportunidade como júnior em IA, que possa conciliar com o mestrado a partir de 2027. Presencial, híbrida ou remota.'
                : 'I am looking for a junior role in AI that I can combine with a master’s degree from 2027. On-site, hybrid or remote.'}
            </p>
            <p className="mt-4 flex flex-wrap gap-x-6 gap-y-3">
              <External href={GITHUB}>GitHub</External>
              <External href={LINKEDIN}>LinkedIn</External>
              <External href={cv(lang)}>CV</External>
              <External href={SOURCE}>{pt ? 'Código deste site' : 'Source of this site'}</External>
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
