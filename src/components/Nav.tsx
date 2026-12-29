import { useState } from 'react'
import { useI18n } from '../hooks/useI18n'

const LINKS = [
  { id: 'projetos', pt: 'Projetos', en: 'Projects', from: 1, to: 5 },
  { id: 'percurso', pt: 'Percurso', en: 'Background', from: 6, to: 6 },
  { id: 'sobre', pt: 'Sobre', en: 'About', from: 7, to: 7 },
  { id: 'contacto', pt: 'Contacto', en: 'Contact', from: 8, to: 8 },
]

interface Props {
  scene: number
  paused: boolean
  onPause: () => void
  onGo: (id: string) => void
}

export function Nav({ scene, paused, onPause, onGo }: Props) {
  const { lang, setLang } = useI18n()
  const [open, setOpen] = useState(false)
  const pt = lang === 'pt'
  const pause = paused ? (pt ? 'Retomar animação' : 'Resume animation') : pt ? 'Pausar animação' : 'Pause animation'
  const go = (id: string) => (e: React.MouseEvent) => { e.preventDefault(); setOpen(false); onGo(id) }

  const links = (className: string) => LINKS.map((l) => (
    <a
      key={l.id}
      href={`#${l.id}`}
      onClick={go(l.id === 'projetos' ? 'mise-recipe-agents' : l.id)}
      aria-current={scene >= l.from && scene <= l.to ? 'true' : undefined}
      className={`text-soft hover:text-ink aria-[current=true]:text-ink transition-colors ${className}`}
    >
      {l[lang]}
    </a>
  ))
  const everything = (className: string) => (
    <a href="#tudo" onClick={() => setOpen(false)} className={`text-soft hover:text-ink transition-colors ${className}`}>
      {pt ? 'Ver tudo numa página' : 'See it all on one page'}
    </a>
  )

  return (
    <header className="nav fixed inset-x-0 top-0 z-30 px-6 lg:px-14">
      <div className="h-20 lg:h-24 grid grid-cols-[1fr_auto] lg:grid-cols-[1fr_auto_1fr] items-center">
        <a href="#inicio" onClick={go('inicio')} className="justify-self-start py-3 font-semibold">Daniel Silva</a>
        <nav className="hidden lg:flex gap-8" aria-label={pt ? 'Navegação principal' : 'Main navigation'}>{links('py-3')}</nav>
        <div className="flex items-center justify-self-end -mr-3">
          {everything('hidden xl:block py-3 mr-5')}
          <button type="button" onClick={onPause} aria-label={pause} title={pause} className="icon motion-reduce:hidden">
            <svg viewBox="0 0 12 12" className="w-3 h-3" fill="currentColor" aria-hidden="true">
              <path d={paused ? 'M2 0v12l9-6z' : 'M1.5 0h3v12h-3zM7.5 0h3v12h-3z'} />
            </svg>
          </button>
          {(['pt', 'en'] as const).map((l) => (
            <button
              key={l}
              type="button"
              onClick={() => setLang(l)}
              aria-pressed={lang === l}
              aria-label={l === 'pt' ? 'Português' : 'English'}
              className={`h-11 px-2.5 transition-colors ${lang === l ? 'text-ink' : 'text-soft hover:text-ink'}`}
            >
              {l.toUpperCase()}
            </button>
          ))}
          <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="menu" aria-label="Menu" className="icon lg:hidden">
            <svg viewBox="0 0 18 12" className="w-[18px] h-3" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
              <path d={open ? 'M3 0l12 12M15 0L3 12' : 'M0 2h18M0 10h18'} />
            </svg>
          </button>
        </div>
      </div>
      {open && (
        <nav id="menu" className="lg:hidden absolute inset-x-0 top-0 -z-10 h-dvh bg-night px-6 pt-28 flex flex-col gap-1" aria-label={pt ? 'Menu' : 'Menu'}>
          {links('title text-4xl py-2.5')}
          {everything('mt-8 py-3 text-lg')}
        </nav>
      )}
    </header>
  )
}
