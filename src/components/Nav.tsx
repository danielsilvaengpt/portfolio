import { useEffect, useRef } from 'react'
import { useI18n } from '../hooks/useI18n'
import { A, Btn, Split } from '../split/side'
import { asksForLess } from '../split/motion'

const LINKS = [
  { id: 'projetos', pt: 'Projetos', en: 'Projects' },
  { id: 'percurso', pt: 'Percurso', en: 'Background' },
  { id: 'sobre', pt: 'Sobre', en: 'About' },
  { id: 'contacto', pt: 'Contacto', en: 'Contact' },
]

export function Nav({ moving, onMoving }: { moving: boolean; onMoving: (on: boolean) => void }) {
  const { lang, setLang } = useI18n()
  const menu = useRef<HTMLDialogElement>(null)
  const close = () => menu.current?.close()
  useEffect(() => {
    const wide = matchMedia('(min-width: 768px)')
    wide.addEventListener('change', close)
    return () => wide.removeEventListener('change', close)
  }, [])

  return (
    <header className="fixed inset-x-0 top-0 z-30">
      <div className="relative overflow-clip">
      <Split>
        <div className="wrap h-16 lg:h-20 flex items-center justify-between">
          <A href="#inicio" className="py-3 font-semibold">Daniel Silva</A>
          <div className="flex items-center gap-5 sm:gap-7 lg:gap-9">
            <nav className="hidden md:flex gap-7 lg:gap-9" aria-label={lang === 'pt' ? 'Principal' : 'Main'}>
              {LINKS.map((l) => <A key={l.id} href={`#${l.id}`} className="py-3 quiet">{l[lang]}</A>)}
            </nav>
            {asksForLess && (
              <Btn onClick={() => onMoving(!moving)} className="py-3 now">
                {lang === 'pt' ? (moving ? 'Parar' : 'Animar') : moving ? 'Stop' : 'Animate'}
              </Btn>
            )}
            <Btn lang={lang === 'pt' ? 'en' : 'pt'} onClick={() => setLang(lang === 'pt' ? 'en' : 'pt')} className="py-3 quiet">
              {lang === 'pt' ? 'English' : 'Português'}
            </Btn>
            <Btn onClick={() => menu.current?.showModal()} className="md:hidden py-3">Menu</Btn>
          </div>
        </div>
      </Split>
      </div>
      <dialog ref={menu} data-over aria-label="Menu" className="side behind menu">
        <div className="wrap h-16 flex items-center justify-between">
          <span className="font-semibold">Daniel Silva</span>
          <button type="button" onClick={close} className="py-3">{lang === 'pt' ? 'Fechar' : 'Close'}</button>
        </div>
        <nav className="wrap pt-10 grid gap-2" aria-label="Menu">
          {LINKS.map((l) => <a key={l.id} href={`#${l.id}`} onClick={close} className="big text-5xl py-2">{l[lang]}</a>)}
        </nav>
      </dialog>
    </header>
  )
}
