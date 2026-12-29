import React from 'react'
import { useI18n } from '../../hooks/useI18n'

export const Footer: React.FC = () => {
  const { lang } = useI18n()

  return (
    <footer className="py-12 bg-dark-base border-t border-border-subtle text-xs text-text-tertiary">
      <div className="max-w-2xl mx-auto px-6 flex flex-col sm:flex-row items-baseline justify-between gap-4">
        <div className="flex items-center gap-2">
                    <span>Daniel Silva, 2026</span>
          <span>
            {lang === 'pt' ? 'Engenheiro Informático Júnior' : 'Junior Computer Engineer'}
          </span>
        </div>

        <div>
          <a
            href="https://github.com/danielsilvaengpt/portfolio"
            target="_blank"
            rel="noreferrer"
            className="text-text-secondary hover:text-text-primary transition-colors underline underline-offset-4"
          >
            {lang === 'pt' ? 'Ver código-fonte deste portfólio' : 'View portfolio source code'}
          </a>
        </div>
      </div>
    </footer>
  )
}
