import { useI18n } from '../hooks/useI18n'
import { PROJECTS } from '../data/projects'
import type { ProjectItem } from '../data/projects'
import { PATH } from '../data/path'
import { SKILL_GROUPS } from '../data/skills'
import { DIRECTION } from '../data/direction'
import { EMAIL, GITHUB, LINKEDIN, SOURCE, cv } from '../data/contact'
import { A, Btn, useBehind } from '../split/side'
import { Title } from './Title'
import { Name } from '../figures/Name'
import { Shot } from '../figures/parts'
import { MiseBehind } from '../figures/Mise'
import { PortBehind } from '../figures/Port'
import { DermBehind } from '../figures/Derm'
import { PinsBehind, PinsFront } from '../figures/PinBed'
import { OptimaBehind } from '../figures/Optima'

const FIGURES: Record<string, { front: (alt: string) => React.ReactNode; behind: (pt: boolean) => React.ReactNode }> = {
  'mise-recipe-agents': { front: (alt) => <Shot name="mise" alt={alt} />, behind: (pt) => <MiseBehind pt={pt} /> },
  'bi-porto': { front: (alt) => <Shot name="port" alt={alt} />, behind: (pt) => <PortBehind pt={pt} /> },
  dermoscan: { front: (alt) => <Shot name="derm" alt={alt} />, behind: (pt) => <DermBehind pt={pt} /> },
  'cnc-controller': { front: (alt) => <PinsFront alt={alt} />, behind: (pt) => <PinsBehind pt={pt} /> },
  'bpm-optima': { front: (alt) => <Shot name="optima" alt={alt} />, behind: (pt) => <OptimaBehind pt={pt} /> },
}

/** Ids only once: the copy behind has none */
const useId = () => { const behind = useBehind(); return (id: string) => (behind ? undefined : id) }

function Hero() {
  const pt = useI18n().lang === 'pt'
  const id = useId()
  return (
    <section id={id('inicio')} className="hero wrap">
      <h1 className="name">
        <span className="sr-only">Daniel Silva</span>
        <Name word={0} />
        <Name word={1} />
      </h1>
      <div className="grid md:grid-cols-2 gap-x-12 gap-y-8 items-end">
        <p className="lead max-w-[21em]">
          {pt
            ? 'Engenheiro informático júnior, focado em IA, RAG e agentes. Em Aveiro.'
            : 'Junior computer engineer, focused on AI, RAG and agents. In Aveiro, Portugal.'}
        </p>
        <p className="flex flex-wrap items-center gap-x-8 gap-y-3 md:justify-end">
          <A href={cv(pt ? 'pt' : 'en')} className="button">{pt ? 'Descarregar CV' : 'Download CV'}</A>
          <A href="#projetos" className="link">{pt ? 'Ver projetos' : 'See projects'}</A>
        </p>
      </div>
    </section>
  )
}

function Project({ p }: { p: ProjectItem }) {
  const pt = useI18n().lang === 'pt'
  const behind = useBehind()
  const id = useId()
  const figure = FIGURES[p.id]
  return (
    <article id={id(p.id)} className="project wrap">
      <div className="flex flex-wrap min-[360px]:flex-nowrap items-baseline justify-between gap-x-6 gap-y-1">
        <Title className="big text-[2.6rem] lg:text-7xl">{pt ? p.namePt : p.nameEn}</Title>
        <p className="quiet whitespace-nowrap">{p.period}</p>
      </div>
      <dl className="mt-6 lg:mt-9 grid md:grid-cols-2 gap-x-12 gap-y-6">
        <div>
          <dt className="font-semibold">{pt ? 'Resultado' : 'Result'}</dt>
          <dd className="mt-1.5 text max-w-[34em]">{pt ? p.leadPt : p.leadEn}</dd>
        </div>
        <div>
          <dt className="font-semibold">{pt ? 'Por trás' : 'Behind it'}</dt>
          <dd className="mt-1.5 text max-w-[34em]">{pt ? p.howPt : p.howEn}</dd>
        </div>
      </dl>
      <figure className="mt-9 lg:mt-14">
        <div data-figure data-arrive className="frame">
          <div data-board className="board">
            {behind ? figure.behind(pt) : figure.front(pt ? p.notePt : p.noteEn)}
          </div>
        </div>
        <figcaption className="mt-4 lg:mt-5 grid md:grid-cols-2 gap-x-12 gap-y-4">
          <span className="quiet max-w-[36em]">{pt ? p.notePt : p.noteEn}</span>
          <span className="flex flex-wrap items-baseline gap-x-8 gap-y-2 md:justify-between">
            <span>{pt ? p.tech : (p.techEn ?? p.tech)}</span>
            <span className="flex gap-7">
              {p.links.map((l) => (
                <A key={l.url} href={l.url} className="link" aria-label={`${pt ? l.labelPt : l.labelEn}: ${pt ? p.namePt : p.nameEn}`}>
                  {pt ? l.labelPt : l.labelEn}
                </A>
              ))}
            </span>
          </span>
        </figcaption>
      </figure>
    </article>
  )
}

function Path({ open, onToggle }: { open: string | null; onToggle: (id: string) => void }) {
  const { lang } = useI18n()
  const id = useId()
  return (
    <section id={id('percurso')} className="block-y wrap">
      <Title className="big text-[2.6rem] lg:text-7xl mb-10 lg:mb-16">{lang === 'pt' ? 'Percurso' : 'Background'}</Title>
      {PATH.map((s) => (
        <div key={s.id} className="step">
          <h3>
            <Btn onClick={() => onToggle(s.id)} aria-expanded={open === s.id} aria-controls={id(`passo-${s.id}`)}>
              <span className="quiet when">{s.period}</span>
              <span className="text-2xl lg:text-[1.75rem] leading-tight font-semibold tracking-tight">{s[lang].title}</span>
              <span className="text sum">{s[lang].lead}</span>
              <svg viewBox="0 0 14 14" aria-hidden="true"><path d="M0 7h14" /><path d="M7 0v14" /></svg>
            </Btn>
          </h3>
          <div id={id(`passo-${s.id}`)} className="more" inert={open !== s.id}>
            <ul>{s[lang].points.map((p) => <li key={p}>{p}</li>)}</ul>
          </div>
        </div>
      ))}
    </section>
  )
}

function About() {
  const { lang, t } = useI18n()
  const pt = lang === 'pt'
  const id = useId()
  return (
    <section id={id('sobre')} className="block-y wrap">
      <Title className="big text-[2.3rem] lg:text-[4rem] leading-[1.06] max-w-[17em] text-balance">{t('about.pullQuote')}</Title>
      <div className="mt-9 lg:mt-14 grid md:grid-cols-2 gap-x-12 gap-y-5 text">
        <p className="max-w-[34em]">{t('about.p1')}</p>
        <p className="max-w-[34em]">{t('about.p2')}</p>
      </div>
      <h3 className="mt-24 lg:mt-36 text-3xl font-semibold tracking-tight">{pt ? 'Competências' : 'Skills'}</h3>
      <div className="mt-8 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-x-6 gap-y-10">
        {SKILL_GROUPS.map((g) => (
          <div key={g.en}>
            <h4 className="font-semibold mb-2">{g[lang]}</h4>
            <ul className="text leading-[1.8]">{g.skills.map(([p, e]) => <li key={e}>{pt ? p : e}</li>)}</ul>
          </div>
        ))}
        <div>
          <h4 className="font-semibold mb-2">{pt ? 'Línguas' : 'Languages spoken'}</h4>
          <p className="text leading-[1.8]">{t('about.factoids.languages')}</p>
        </div>
      </div>
      <h3 className="mt-24 lg:mt-36 text-3xl font-semibold tracking-tight">{pt ? 'Para onde vou' : 'Where I am heading'}</h3>
      <ol className="mt-8 grid md:grid-cols-3 gap-x-12 gap-y-10">
        {DIRECTION.map((d) => (
          <li key={d.en[1]}>
            <p className="quiet">{d[lang][0]}</p>
            <h4 className="mt-1.5 mb-2.5 text-xl leading-tight font-semibold tracking-tight">{d[lang][1]}</h4>
            <p className="text">{d[lang][2]}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}

function Contact() {
  const pt = useI18n().lang === 'pt'
  const id = useId()
  return (
    <section id={id('contacto')} className="contact wrap">
      <Title className="big text-[min(3.75rem,15.4vw)] md:text-8xl lg:text-[9rem]">{pt ? 'Vamos falar.' : 'Let’s talk.'}</Title>
      <div className="grid gap-y-12">
        <p><A href={`mailto:${EMAIL}`} className="link text-[1.25rem] sm:text-3xl lg:text-4xl font-semibold tracking-tight">{EMAIL}</A></p>
        <p className="flex flex-wrap gap-x-9 gap-y-3">
          <A href={LINKEDIN} className="link">LinkedIn</A>
          <A href={GITHUB} className="link">GitHub</A>
          <A href={cv(pt ? 'pt' : 'en')} className="link">{pt ? 'Descarregar CV' : 'Download CV'}</A>
          <A href={SOURCE} className="link">{pt ? 'Código deste site' : 'Source of this site'}</A>
        </p>
      </div>
    </section>
  )
}

export function Page({ open, onToggle }: { open: string | null; onToggle: (id: string) => void }) {
  const Main = useBehind() ? 'div' : 'main'
  const id = useId()
  return (
    <Main>
      <Hero />
      <div id={id('projetos')} className="projects">{PROJECTS.map((p) => <Project key={p.id} p={p} />)}</div>
      <Path open={open} onToggle={onToggle} />
      <About />
      <Contact />
    </Main>
  )
}
