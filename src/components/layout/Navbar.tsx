import React, { useState } from 'react'
import { useScrollSpy } from '../../hooks/useScrollSpy'
import { useI18n } from '../../hooks/useI18n'

export const Navbar: React.FC = () => {
  const { lang, setLang } = useI18n()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const navLinks = [
    { href: '#sobre', labelPt: 'Sobre', labelEn: 'About' },
    { href: '#projetos', labelPt: 'Projetos', labelEn: 'Projects' },
    { href: '#experiencia', labelPt: 'Experiência', labelEn: 'Experience' },
    { href: '#competencias', labelPt: 'Competências', labelEn: 'Skills' },
    { href: '#aprender', labelPt: 'Rumo', labelEn: 'Direction' },
    { href: '#contacto', labelPt: 'Contacto', labelEn: 'Contact' },
  ]

  const { active } = useScrollSpy(navLinks.map((link) => link.href.slice(1)))

  return (
    <header className="sticky top-0 z-50 bg-dark-base/75 backdrop-blur-xl border-b border-border-subtle">
      <div className="max-w-2xl mx-auto px-6 h-16 flex items-center justify-between">
        {/* Brand / Logo */}
        <a href="#" aria-label="Daniel Silva" className="flex items-center gap-2.5 group">
                    <span className="font-semibold text-base tracking-tight text-text-primary group-hover:text-brand-accent transition-colors">
            DS
          </span>
        </a>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-5 text-sm" aria-label="Navegação principal">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              aria-current={active === link.href.slice(1) ? 'true' : undefined}
              className="text-text-tertiary hover:text-text-primary aria-[current=true]:text-text-primary transition-colors text-[13px]"
            >
              {lang === 'pt' ? link.labelPt : link.labelEn}
            </a>
          ))}

          {/* Language Toggle */}
          <div className="flex items-center border-l border-border-subtle pl-4 text-xs font-mono">
            <button
              onClick={() => setLang('pt')}
              className={`px-1.5 py-0.5 rounded ${lang === 'pt' ? 'font-bold text-white bg-dark-elevated' : 'text-text-tertiary hover:text-text-secondary'}`}
              aria-label="Versão em Português"
            >
              PT
            </button>
            <span className="text-border-subtle mx-1">/</span>
            <button
              onClick={() => setLang('en')}
              className={`px-1.5 py-0.5 rounded ${lang === 'en' ? 'font-bold text-white bg-dark-elevated' : 'text-text-tertiary hover:text-text-secondary'}`}
              aria-label="English version"
            >
              EN
            </button>
          </div>
        </nav>

        {/* Mobile menu trigger */}
        <div className="flex items-center md:hidden gap-3">
          <div className="flex items-center text-xs font-mono">
            <button
              onClick={() => setLang('pt')}
              className={lang === 'pt' ? 'font-bold text-white' : 'text-text-tertiary'}
            >
              PT
            </button>
            <span className="text-border-subtle mx-1">/</span>
            <button
              onClick={() => setLang('en')}
              className={lang === 'en' ? 'font-bold text-white' : 'text-text-tertiary'}
            >
              EN
            </button>
          </div>

          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-1.5 rounded border border-border-subtle text-text-secondary text-xs font-mono"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? '✕' : '☰'}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <nav className="md:hidden border-t border-border-subtle bg-dark-surface/95 px-6 py-4 flex flex-col gap-3">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setMobileMenuOpen(false)}
              className="text-text-secondary hover:text-white text-sm py-1.5"
            >
              {lang === 'pt' ? link.labelPt : link.labelEn}
            </a>
          ))}
        </nav>
      )}
    </header>
  )
}
