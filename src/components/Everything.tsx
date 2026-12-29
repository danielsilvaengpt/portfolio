import { useI18n } from '../hooks/useI18n'
import { PROJECTS } from '../data/projects'
import { PATH } from '../data/path'
import { SKILL_GROUPS } from '../data/skills'
import { DIRECTION } from '../data/direction'
import { EMAIL, GITHUB, LINKEDIN, SOURCE, cv } from '../data/contact'

const Block = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <section className="border-t border-line py-10 lg:py-14 grid lg:grid-cols-[1fr_3fr] gap-6 lg:gap-12">
    <h2 className="title text-3xl">{title}</h2>
    <div className="grid gap-10">{children}</div>
  </section>
)

/** The whole portfolio as plain text: for whoever is in a hurry, and for browsers that cannot draw the room */
export function Everything({ canReturn }: { canReturn: boolean }) {
  const { lang, setLang, t } = useI18n()
  const pt = lang === 'pt'
  return (
    <div className="max-w-[1180px] mx-auto px-6 lg:px-14 pb-24">
      <header className="h-20 lg:h-24 flex items-center justify-between">
        {canReturn ? <a href="#inicio" className="link">{pt ? 'Voltar à versão com luz' : 'Back to the version with light'}</a> : <span />}
        <button type="button" lang={pt ? 'en' : 'pt'} onClick={() => setLang(pt ? 'en' : 'pt')} className="h-11 px-3 -mr-3">{pt ? 'English' : 'Português'}</button>
      </header>
      <main>
        <div className="pt-8 pb-14 lg:pt-14 lg:pb-20 grid gap-6">
          <h1 className="title text-6xl lg:text-8xl">Daniel Silva</h1>
          <p className="text-xl lg:text-2xl leading-snug max-w-[32em]">
            {pt ? 'Engenheiro informático júnior, focado em IA, RAG e agentes. Aveiro.' : 'Junior computer engineer, focused on AI, RAG and agents. Aveiro, Portugal.'}
          </p>
          <p className="text-body max-w-[42em]">{t('about.p1')} {t('about.p2')}</p>
          <p className="flex flex-wrap items-center gap-x-7 gap-y-4">
            <a href={cv(lang)} target="_blank" rel="noreferrer" className="button">{pt ? 'Descarregar CV' : 'Download CV'}</a>
            <a href={`mailto:${EMAIL}`} className="link">{EMAIL}</a>
            <a href={LINKEDIN} target="_blank" rel="noreferrer" className="link">LinkedIn</a>
            <a href={GITHUB} target="_blank" rel="noreferrer" className="link">GitHub</a>
          </p>
        </div>

        <Block title={pt ? 'Percurso' : 'Background'}>
          {PATH.map((s) => (
            <article key={s.id}>
              <div className="flex justify-between gap-6 items-baseline">
                <h3 className="text-xl font-medium">{s[lang].title}</h3>
                <p className="text-soft whitespace-nowrap">{s.period}</p>
              </div>
              <p className="mt-1">{s[lang].lead}</p>
              <ul className="mt-3 grid gap-2 text-body max-w-[44em]">{s[lang].points.map((p) => <li key={p}>{p}</li>)}</ul>
            </article>
          ))}
        </Block>
        <Block title={pt ? 'Projetos' : 'Projects'}>
          {PROJECTS.map((p) => (
            <article key={p.id}>
              <div className="flex justify-between gap-6 items-baseline">
                <h3 className="text-xl font-medium text-balance">{pt ? p.titlePt : p.titleEn}</h3>
                <p className="text-soft whitespace-nowrap">{p.period}</p>
              </div>
              <p className="mt-2 text-body max-w-[44em]">{pt ? p.descriptionPt : p.descriptionEn}</p>
              <p className="mt-2 text-soft">{pt ? p.tech : (p.techEn ?? p.tech)}</p>
              <p className="mt-3 flex gap-6">
                {p.links.map((l) => <a key={l.url} href={l.url} target="_blank" rel="noreferrer" className="link">{pt ? l.labelPt : l.labelEn}</a>)}
              </p>
            </article>
          ))}
        </Block>
        <Block title={pt ? 'Competências' : 'Skills'}>
          <dl className="grid gap-5">
            {SKILL_GROUPS.map((g) => (
              <div key={g.en}>
                <dt className="font-semibold">{g[lang]}</dt>
                <dd className="text-body">{g.skills.map(([p, e]) => (pt ? p : e)).join(', ')}</dd>
              </div>
            ))}
            <div>
              <dt className="font-semibold">{pt ? 'Línguas' : 'Languages spoken'}</dt>
              <dd className="text-body">{t('about.factoids.languages')}</dd>
            </div>
          </dl>
        </Block>
        <Block title={pt ? 'Para onde vou' : 'Where I am heading'}>
          {DIRECTION.map((d) => (
            <article key={d.en[1]}>
              <h3 className="text-xl font-medium">{d[lang][1]}</h3>
              <p className="text-soft">{d[lang][0]}</p>
              <p className="mt-2 text-body max-w-[44em]">{d[lang][2]}</p>
            </article>
          ))}
        </Block>
      </main>
      <footer className="border-t border-line pt-8">
        <a href={SOURCE} target="_blank" rel="noreferrer" className="link">{pt ? 'Código deste site' : 'Source of this site'}</a>
      </footer>
    </div>
  )
}
