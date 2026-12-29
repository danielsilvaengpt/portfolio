import React from 'react'
import { useI18n } from '../../hooks/useI18n'

export const Footer: React.FC = () => {
  const { lang } = useI18n()

  return (
    <footer className="py-12 relative border-t border-border-subtle text-sm text-text-tertiary">
      <div className="max-w-content mx-auto px-6 lg:px-12 flex flex-col sm:flex-row items-baseline justify-between gap-4">
        <div className="flex flex-wrap items-center gap-x-4">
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
            className="link"
          >
            {lang === 'pt' ? 'Ver código-fonte deste portfólio' : 'View portfolio source code'}
          </a>
        </div>
      </div>
    </footer>
  )
}
