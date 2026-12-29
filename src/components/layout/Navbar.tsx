import React, { useState } from 'react'
import { useScrollSpy } from '../../hooks/useScrollSpy'
import { useI18n } from '../../hooks/useI18n'

const LINKS = [
  { href: '#sobre', pt: 'Sobre', en: 'About' },
  { href: '#projetos', pt: 'Projetos', en: 'Projects' },
  { href: '#experiencia', pt: 'Experiência', en: 'Experience' },
  { href: '#competencias', pt: 'Competências', en: 'Skills' },
  { href: '#aprender', pt: 'Rumo', en: 'Direction' },
  { href: '#contacto', pt: 'Contacto', en: 'Contact' },
]
const IDS = LINKS.map((l) => l.href.slice(1))

export const Navbar: React.FC<{ paused: boolean; onPause: () => void }> = ({ paused, onPause }) => {
  const { lang, setLang } = useI18n()
  const [open, setOpen] = useState(false)
  const { active, barRef } = useScrollSpy(IDS)
  const pt = lang === 'pt'
  const pauseLabel = paused ? (pt ? 'Retomar animação' : 'Resume animation') : pt ? 'Pausar animação' : 'Pause animation'

  const links = (className: string) =>
    LINKS.map((l) => (
      <a
        key={l.href}
        href={l.href}
        onClick={() => setOpen(false)}
        aria-current={active === l.href.slice(1) ? 'true' : undefined}
        className={`text-text-secondary hover:text-text-primary aria-[current=true]:text-text-primary transition-colors ${className}`}
      >
        {l[lang]}
      </a>
    ))

  return (
    <header className="sticky top-0 z-50 bg-dark-base/80 backdrop-blur-lg">
      <div className="max-w-content mx-auto px-6 lg:px-12 h-16 flex items-center justify-between gap-6">
        <a href="#" className="font-semibold tracking-tight">Daniel Silva</a>

        <nav className="hidden lg:flex items-center gap-8 text-[15px]" aria-label={pt ? 'Navegação principal' : 'Main navigation'}>
          {links('')}
        </nav>

        <div className="flex items-center gap-1 text-sm">
          <button
            type="button"
            onClick={onPause}
            aria-label={pauseLabel}
            title={pauseLabel}
            className="w-11 h-11 grid place-items-center text-text-secondary hover:text-text-primary transition-colors motion-reduce:hidden"
          >
            <svg viewBox="0 0 12 12" className="w-3 h-3" fill="currentColor" aria-hidden="true">
              {paused ? <path d="M2 0v12l9-6z" /> : <path d="M1.5 0h3v12h-3zM7.5 0h3v12h-3z" />}
            </svg>
          </button>
          {(['pt', 'en'] as const).map((l) => (
            <button
              key={l}
              type="button"
              onClick={() => setLang(l)}
              aria-pressed={lang === l}
              aria-label={l === 'pt' ? 'Português' : 'English'}
              className={`h-11 px-2 transition-colors ${lang === l ? 'text-text-primary font-semibold' : 'text-text-tertiary hover:text-text-primary'}`}
            >
              {l.toUpperCase()}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setOpen(!open)}
            aria-expanded={open}
            aria-controls="menu"
            aria-label={pt ? 'Menu' : 'Menu'}
            className="lg:hidden w-11 h-11 -mr-3 grid place-items-center"
          >
            <svg viewBox="0 0 18 12" className="w-[18px] h-3" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
              <path d={open ? 'M3 0l12 12M15 0L3 12' : 'M0 2h18M0 10h18'} />
            </svg>
          </button>
        </div>
      </div>

      {/* Reading progress, in the colours of heated steel */}
      <div className="absolute inset-x-0 bottom-0 h-px bg-border-subtle" aria-hidden="true">
        <div ref={barRef} className="h-full origin-left" style={{ background: 'var(--temper)', transform: 'scaleX(0)' }} />
      </div>

      {open && (
        <nav id="menu" className="lg:hidden absolute inset-x-0 top-16 h-[calc(100svh-4rem)] bg-dark-base px-6 py-10 flex flex-col gap-2">
          {links('text-3xl font-medium tracking-tight py-2')}
        </nav>
      )}
    </header>
  )
}
