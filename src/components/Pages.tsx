import { useI18n } from '../hooks/useI18n'
import { PATH } from '../data/path'
import { DIRECTION } from '../data/direction'
import { SKILL_GROUPS } from '../data/skills'

export function Path() {
  const { lang } = useI18n()
  return (
    <section id="percurso" data-scene className="page">
      <div data-caption className="lg:w-[70%]">
        <h2 className="title text-6xl lg:text-[5.6rem] mb-10 lg:mb-12">{lang === 'pt' ? 'Percurso' : 'Background'}</h2>
        {PATH.map((step) => (
          <details key={step.id} className="step">
            <summary>
              <h3 className="text-2xl lg:text-[1.65rem] leading-tight tracking-tight font-medium">{step[lang].title}</h3>
              <span className="lead">{step[lang].lead}</span>
              <span className="when">{step.period}</span>
              <svg viewBox="0 0 12 12" className="mark" stroke="currentColor" strokeWidth="1.2" aria-hidden="true"><path d="M0 6h12" /><path d="M6 0v12" /></svg>
            </summary>
            <ul>{step[lang].points.map((p) => <li key={p}>{p}</li>)}</ul>
          </details>
        ))}
      </div>
    </section>
  )
}

export function About() {
  const { lang, t } = useI18n()
  const pt = lang === 'pt'
  return (
    <section id="sobre" data-scene className="page">
      <div data-caption className="lg:w-[72%]">
        <h2 className="title text-[2.5rem] lg:text-[clamp(3rem,4.2vw,4rem)] leading-[1.05] max-w-[15em] text-balance">{t('about.pullQuote')}</h2>
        <div className="mt-10 lg:mt-14 grid lg:grid-cols-2 gap-6 lg:gap-12 text-lg text-body">
          <p>{t('about.p1')}</p>
          <p>{t('about.p2')}</p>
        </div>

        <h3 className="mt-20 lg:mt-28 mb-7 title text-3xl">{pt ? 'Competências' : 'Skills'}</h3>
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-10">
          {SKILL_GROUPS.map((g) => (
            <div key={g.en}>
              <h4 className="font-semibold mb-2">{g[lang]}</h4>
              <ul className="text-body leading-[1.75]">{g.skills.map(([p, e]) => <li key={e}>{pt ? p : e}</li>)}</ul>
            </div>
          ))}
          <div>
            <h4 className="font-semibold mb-2">{pt ? 'Línguas' : 'Languages spoken'}</h4>
            <p className="text-body leading-[1.75]">{t('about.factoids.languages')}</p>
          </div>
        </div>

        <h3 className="mt-20 lg:mt-28 mb-7 title text-3xl">{pt ? 'Para onde vou' : 'Where I am heading'}</h3>
        <ol className="grid lg:grid-cols-3 gap-10 lg:gap-8">
          {DIRECTION.map((d) => (
            <li key={d.en[1]}>
              <p className="text-soft">{d[lang][0]}</p>
              <h4 className="mt-2 mb-3 text-xl leading-tight tracking-tight font-medium">{d[lang][1]}</h4>
              <p className="text-body">{d[lang][2]}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
