import React from 'react'
import { useI18n } from '../../hooks/useI18n'
import { ScrollWords } from '../ui/ScrollWords'
import { Section } from '../ui/Section'

export const About: React.FC = () => {
  const { t } = useI18n()

  return (
    <Section id="sobre" title={t('about.title')}>
      <ScrollWords
        text={t('about.pullQuote')}
        className="text-2xl sm:text-4xl font-light leading-snug tracking-tight text-text-primary mb-10"
      />
      <p className="text-base sm:text-lg leading-relaxed text-text-secondary max-w-[62ch] mb-5">{t('about.p1')}</p>
      <p className="text-base sm:text-lg leading-relaxed text-text-secondary max-w-[62ch] mb-12">{t('about.p2')}</p>
      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 text-sm text-text-secondary">
        {['location', 'status', 'degree', 'honor', 'languages'].map((key) => (
          <li key={key} className="py-3 border-t border-border-subtle">
            {t(`about.factoids.${key}`)}
          </li>
        ))}
      </ul>
    </Section>
  )
}
