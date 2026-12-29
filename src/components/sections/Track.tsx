import React, { useId, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { useI18n } from '../../hooks/useI18n'
import { SKILL_GROUPS, SKILLS, type Skill } from '../../data/skills'
import { WORKS, type Kind, type Work } from '../../data/works'
import meaning from '../../meaning/meaning.json'

const EASE = [0.16, 1, 0.3, 1] as const
const near = meaning.works as Record<string, number[]>
const FILTERS: { id: Kind | 'all'; pt: string; en: string }[] = [
  { id: 'all', pt: 'Tudo', en: 'All' },
  { id: 'project', pt: 'Projetos', en: 'Projects' },
  { id: 'work', pt: 'Estágios', en: 'Internships' },
  { id: 'study', pt: 'Formação', en: 'Education' },
]
const KIND = {
  project: { pt: 'Projeto', en: 'Project' },
  work: { pt: 'Estágio', en: 'Internship' },
  study: { pt: 'Formação', en: 'Education' },
}

/** Places where the skill was used come first; the rest follow by closeness in meaning */
function rank(skill: Skill | null, works: Work[]) {
  if (!skill) return works.map((work) => ({ work, used: false, score: 0 }))
  const i = SKILLS.indexOf(skill)
  return works
    .map((work) => ({ work, used: skill.used.includes(work.id), score: near[work.id][i] }))
    .sort((a, b) => Number(b.used) - Number(a.used) || b.score - a.score)
}

export const Track: React.FC = () => {
  const { lang } = useI18n()
  const pt = lang === 'pt'
  const still = useReducedMotion()
  const [skill, setSkill] = useState<Skill | null>(null)
  const [filter, setFilter] = useState<Kind | 'all'>('all')
  const [open, setOpen] = useState<string | null>(WORKS[0].id)
  const panel = useRef<HTMLDivElement>(null)

  const list = rank(skill, WORKS.filter((w) => filter === 'all' || w.kind === filter))
  const hits = list.filter((r) => r.used).length

  const reveal = () => {
    // After the list has been put in its new order
    setTimeout(() => {
      const box = panel.current?.getBoundingClientRect()
      if (!box || (box.top >= 0 && box.top < window.innerHeight * 0.4)) return
      window.scrollTo({ top: window.scrollY + box.top - 88, behavior: still ? 'auto' : 'smooth' })
    }, 60)
  }
  const choose = (next: Skill | null, kind = filter) => {
    setSkill(next)
    setFilter(kind)
    setOpen(rank(next, WORKS.filter((w) => kind === 'all' || w.kind === kind))[0]?.work.id ?? null)
    if (next) reveal()
  }

  const title = !skill
    ? pt ? 'Percurso' : 'My work'
    : hits
      ? `${pt ? 'Onde usei' : 'Where I used'} ${skill[lang]}`
      : `${pt ? 'Mais próximo de' : 'Closest to'} ${skill[lang]}`

  return (
    <section id="percurso" className="max-w-content mx-auto px-6 lg:px-12 pt-16 pb-28 sm:pb-40 grid lg:grid-cols-[5fr_8fr] gap-14 lg:gap-20 items-start">
      <div className="lg:[@media(min-height:821px)]:sticky lg:top-20">
        <h2 data-arrive className="text-lg font-medium">{pt ? 'Competências' : 'Skills'}</h2>
        <p data-arrive className="mt-1 mb-5 text-text-secondary">
          {pt ? 'Escolhe uma, e o percurso reorganiza-se.' : 'Pick one and my work rearranges itself.'}
        </p>
        <div className="space-y-4">
          {SKILL_GROUPS.map((group) => (
            <div key={group.en}>
              <h3 data-arrive className="text-sm text-text-tertiary mb-0.5">{group[lang]}</h3>
              <ul className="grid grid-cols-2 gap-x-6">
                {group.skills.map((s) => {
                  const i = SKILLS.indexOf(s)
                  const on = s === skill
                  const closeness = skill ? meaning.near[SKILLS.indexOf(skill)][i] : 1
                  return (
                    <li key={s.id}>
                      <span data-word={i} className="word">
                        <button
                          type="button"
                          aria-pressed={on}
                          onClick={() => choose(on ? null : s)}
                          className={`skill ${on ? 'skill-on' : ''}`}
                          style={{ opacity: on || !skill ? 1 : 0.62 + Math.min(0.38, Math.max(0, closeness - 0.2)) }}
                        >
                          {s[lang]}
                        </button>
                      </span>
                    </li>
                  )
                })}
              </ul>
            </div>
          ))}
        </div>
      </div>

      <div ref={panel} data-arrive>
        <div className="flex items-start justify-between gap-6">
          <h2 className="wide relative text-[clamp(2rem,4.4vw,3.75rem)] font-medium tracking-tight leading-[1.05] overflow-hidden pb-[0.12em]" aria-live="polite">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={title}
                className="block"
                initial={still ? false : { y: '100%' }}
                animate={{ y: 0 }}
                exit={still ? undefined : { y: '-110%' }}
                transition={{ duration: 0.6, ease: EASE }}
              >
                {title}
              </motion.span>
            </AnimatePresence>
          </h2>
          {skill && (
            <button type="button" onClick={() => choose(null)} className="shrink-0 h-11 text-text-secondary hover:text-text-primary transition-colors">
              {pt ? 'Repor' : 'Reset'}
            </button>
          )}
        </div>

        <div role="group" aria-label={pt ? 'Filtrar percurso' : 'Filter my work'} className="mt-5 mb-4 flex flex-wrap gap-x-6">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              aria-pressed={filter === f.id}
              onClick={() => choose(skill, f.id)}
              className={`relative h-11 transition-colors ${filter === f.id ? 'text-text-primary' : 'text-text-tertiary hover:text-text-primary'}`}
            >
              {f[lang]}
              {filter === f.id && <motion.span layoutId="filter" className="absolute inset-x-0 bottom-1.5 h-px bg-text-primary" transition={{ duration: still ? 0 : 0.5, ease: EASE }} />}
            </button>
          ))}
        </div>

        <ol className="border-b border-border-subtle">
          <AnimatePresence initial={false} mode="popLayout">
            {list.map(({ work, used, score }, i) => (
              <motion.li
                key={work.id}
                layout={still ? false : 'position'}
                initial={still ? false : { opacity: 0 }}
                animate={{ opacity: !skill || used || (!hits && i === 0) ? 1 : i < 4 ? 0.82 : 0.66 }}
                exit={{ opacity: 0, transition: { duration: 0.15 } }}
                transition={{ layout: { type: 'spring', stiffness: 150, damping: 24, delay: i * 0.018 }, opacity: { duration: 0.6 } }}
                whileHover={{ opacity: 1 }}
                className="border-t border-border-subtle"
              >
                <Row
                  work={work}
                  open={open === work.id}
                  onToggle={() => setOpen(open === work.id ? null : work.id)}
                  note={!skill ? undefined : used ? (pt ? 'Usado aqui' : 'Used here') : score.toLocaleString(lang, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  strong={used}
                />
              </motion.li>
            ))}
          </AnimatePresence>
        </ol>
        <p className="mt-6 text-sm leading-relaxed text-text-tertiary max-w-[62ch]">
          {pt
            ? 'Primeiro aparecem os sítios onde usei a competência. A ordem dos restantes vem da semelhança de cosseno entre embeddings (all-MiniLM-L6-v2), calculada a partir dos textos desta página.'
            : 'Places where I used the skill come first. The others are ordered by cosine similarity between embeddings (all-MiniLM-L6-v2), computed from the text on this page.'}
        </p>
      </div>
    </section>
  )
}

const Row: React.FC<{ work: Work; open: boolean; onToggle: () => void; note?: string; strong: boolean }> = ({
  work, open, onToggle, note, strong,
}) => {
  const { lang } = useI18n()
  const pt = lang === 'pt'
  const still = useReducedMotion()
  const id = useId()
  const text = work[lang]

  return (
    <>
      <h3>
        <button type="button" aria-expanded={open} aria-controls={id} onClick={onToggle} className="group w-full py-[1.15rem] text-left grid grid-cols-[1fr_auto] items-baseline gap-x-6 gap-y-1">
          <span className="text-lg sm:text-[1.4rem] font-medium tracking-tight leading-snug">{text.title}</span>
          <span className={`text-sm tabular-nums justify-self-end ${strong ? 'text-text-primary' : 'text-text-tertiary'}`}>{note ?? work.period}</span>
          <span className="text-sm text-text-tertiary">
            {KIND[work.kind][lang]}{note ? `, ${work.period}` : ''}
          </span>
          <svg viewBox="0 0 12 12" className={`w-3 h-3 self-center justify-self-end text-text-tertiary group-hover:text-text-primary transition-transform duration-500 ${open ? 'rotate-45' : ''}`} stroke="currentColor" strokeWidth="1.25" aria-hidden="true">
            <path d="M6 0v12M0 6h12" />
          </svg>
        </button>
      </h3>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={id}
            initial={still ? false : { height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={still ? undefined : { height: 0, opacity: 0 }}
            transition={{ duration: 0.55, ease: EASE }}
            className="overflow-hidden"
          >
            <div className="pb-7 max-w-[62ch] leading-relaxed text-text-secondary space-y-3">
              {text.text && <p>{text.text}</p>}
              {text.points?.map((point) => <p key={point}>{point}</p>)}
              {text.tech && <p className="text-sm text-text-tertiary">{text.tech}</p>}
              {work.links.length > 0 && (
                <p className="flex gap-7 pt-2 font-medium">
                  {work.links.map((link) => (
                    <a key={link.url} href={link.url} target="_blank" rel="noreferrer" className="link">
                      {pt ? link.labelPt : link.labelEn}
                      <span className="sr-only">: {text.title}</span>
                    </a>
                  ))}
                </p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
